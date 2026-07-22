package api

import (
"go.uber.org/zap"
"rule-engine/pkg/config/postgre"
"rule-engine/pkg/repository"
"rule-engine/pkg/service"
)

type Api struct {
	CampaignApi    CampaignApi
	HealthCheckApi *HealthCheckApi
}

func NewApi(postgre *postgre.DB, log *zap.Logger) *Api {
	repo := repository.NewRepository(postgre.Db)
	svc := service.NewCampaignService(repo, log)
	return &Api{
		CampaignApi:    NewCampaignApi(svc, log),
		HealthCheckApi: NewHealthCheckApi(),
	}
}
