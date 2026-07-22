package main

import (
"fmt"
_ "github.com/golang-migrate/migrate/v4/database/postgres"
_ "github.com/golang-migrate/migrate/v4/source/file"
"os"
"rule-engine/pkg/api"
"rule-engine/pkg/config/config"
"rule-engine/pkg/config/migrate"
"rule-engine/pkg/config/postgre"
"rule-engine/pkg/logging"
"rule-engine/pkg/router"
"strings"
)

func main() {
	env := readEnv()
	newConfig := config.NewConfig(env)
	newLog := logging.NewLog(newConfig.Log)
	migrate.NewMig(newConfig.Postgre, newLog)
	newDB := postgre.NewDB(newConfig.Postgre, newLog)
	newApi := api.NewApi(newDB, newLog)
	newRouter := router.NewRouter(newApi, newConfig, newLog)
	newLog.Info("Application server starting")
	newRouter.RunHttpServer(newLog)
}

func readEnv() string {
	p, _ := os.LookupEnv("ACTIVE_PROFILE")
	p = strings.ToUpper(p)
	fmt.Println("Active profile(environment): " + p)
	return p
}
