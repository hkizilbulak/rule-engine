// Migration is handled by Liquibase via Docker Compose.
// This package is kept as a no-op placeholder.
package migrate

import (
"go.uber.org/zap"
"rule-engine/pkg/config/config"
)

type Mig struct{}

func NewMig(c config.PostgreConfig, log *zap.Logger) *Mig {
	log.Info("DB migration is managed by Liquibase — skipping golang-migrate.")
	return &Mig{}
}
