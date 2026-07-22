package router

import (
"context"
"net/http"
"os"
"os/signal"
"sync"
"time"

"github.com/gorilla/mux"
"github.com/prometheus/client_golang/prometheus/promhttp"
"github.com/rs/cors"
"go.uber.org/zap"
"rule-engine/pkg/api"
"rule-engine/pkg/config/config"
)

type Router struct {
	router       *mux.Router
	serverConfig *config.ServerConfig
}

func NewRouter(a *api.Api, c *config.Config, log *zap.Logger) *Router {
	r := mux.NewRouter().StrictSlash(true)

	r.HandleFunc("/api/v1/campaigns/rules/reload", a.CampaignApi.ReloadRules).Methods("GET", "OPTIONS")
	r.HandleFunc("/api/v1/campaigns/rules", a.CampaignApi.ListRules).Methods("GET", "OPTIONS")
	r.HandleFunc("/api/v1/campaigns/rules", a.CampaignApi.CreateRule).Methods("POST", "OPTIONS")
	r.HandleFunc("/api/v1/campaigns/rules/{id}", a.CampaignApi.UpdateRule).Methods("PUT", "OPTIONS")
	r.HandleFunc("/api/v1/campaigns/rules/{id}", a.CampaignApi.DeleteRule).Methods("DELETE", "OPTIONS")
	r.HandleFunc("/api/v1/campaigns/check", a.CampaignApi.Check).Methods("POST", "OPTIONS")
	r.HandleFunc("/healthcheck", a.HealthCheckApi.HealthCheck(log)).Methods("GET")
	r.Path("/metrics").Handler(promhttp.Handler()).Methods("GET")

	log.Info("Routes registered")
	return &Router{r, &c.Server}
}

func (router *Router) RunHttpServer(log *zap.Logger) {
	corsHandler := cors.New(cors.Options{
AllowedOrigins:   []string{"*"},
AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
AllowedHeaders:   []string{"Content-Type", "Authorization"},
AllowCredentials: false,
})

	handler := corsHandler.Handler(router.router)

	wg := &sync.WaitGroup{}
	wg.Add(1)
	server := &http.Server{Addr: router.serverConfig.Port, Handler: handler}

	go func() {
		defer wg.Done()
		log.Info("HTTP server listening", zap.String("port", router.serverConfig.Port))
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal("Server error", zap.Error(err))
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt)
	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	log.Info("Shutting down server...")
	if err := server.Shutdown(ctx); err != nil {
		log.Fatal("Server shutdown error", zap.Error(err))
	}
	wg.Wait()
}
