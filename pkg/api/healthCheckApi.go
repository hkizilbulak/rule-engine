package api

import (
	"encoding/json"
	"go.uber.org/zap"
	"net/http"
)

type IHealthCheckApi interface {
	HealthCheck(log *zap.Logger) http.HandlerFunc
}

type HealthCheckApi struct {
}

func (h HealthCheckApi) HealthCheck(log *zap.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		response, _ := json.Marshal("UP")
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, err := w.Write(response)
		if err != nil {
			log.Error("Write error response", zap.Error(err))
			return
		}
	}
}

func NewHealthCheckApi() *HealthCheckApi {
	return &HealthCheckApi{}
}
