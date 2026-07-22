package logging

import (
"go.uber.org/zap"
"rule-engine/pkg/config/config"
)

func NewLog(c config.LogConfig) *zap.Logger {
	logger, err := zap.NewProduction()
	if err != nil {
		panic(err)
	}
	return logger
}
