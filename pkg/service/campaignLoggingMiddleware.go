package service

import (
"go.uber.org/zap"
"rule-engine/pkg/model"
"rule-engine/pkg/model/paymentCampaign/request"
"rule-engine/pkg/model/paymentCampaign/response"
"time"
)

type CampaignLoggingMiddleware struct {
	Logger *zap.Logger
	Next   ICampaignService
}

func (mw CampaignLoggingMiddleware) Reload(log *zap.Logger) (err error) {
	defer func(begin time.Time) {
		mw.Logger.Info("Reload", zap.Duration("took", time.Since(begin)), zap.Error(err))
	}(time.Now())
	err = mw.Next.Reload(log)
	return
}

func (mw CampaignLoggingMiddleware) Check(trx request.PaymentCampaignRequest, log *zap.Logger) (output response.PaymentCampaignResponse, err error) {
	defer func(begin time.Time) {
		mw.Logger.Info("Check", zap.String("hash", trx.Hash), zap.Duration("took", time.Since(begin)), zap.Error(err))
	}(time.Now())
	output, err = mw.Next.Check(trx, log)
	return
}

func (mw CampaignLoggingMiddleware) ListRules(log *zap.Logger) (output []model.Rule, err error) {
	defer func(begin time.Time) {
		mw.Logger.Info("ListRules", zap.Int("count", len(output)), zap.Duration("took", time.Since(begin)), zap.Error(err))
	}(time.Now())
	output, err = mw.Next.ListRules(log)
	return
}

func (mw CampaignLoggingMiddleware) CreateRule(rule *model.Rule, log *zap.Logger) (err error) {
	defer func(begin time.Time) {
		mw.Logger.Info("CreateRule", zap.String("shortDescription", rule.ShortDescription), zap.Duration("took", time.Since(begin)), zap.Error(err))
	}(time.Now())
	err = mw.Next.CreateRule(rule, log)
	return
}

func (mw CampaignLoggingMiddleware) UpdateRule(rule *model.Rule, log *zap.Logger) (err error) {
	defer func(begin time.Time) {
		mw.Logger.Info("UpdateRule", zap.Int64("id", rule.ID), zap.Duration("took", time.Since(begin)), zap.Error(err))
	}(time.Now())
	err = mw.Next.UpdateRule(rule, log)
	return
}

func (mw CampaignLoggingMiddleware) DeleteRule(id int64, log *zap.Logger) (err error) {
	defer func(begin time.Time) {
		mw.Logger.Info("DeleteRule", zap.Int64("id", id), zap.Duration("took", time.Since(begin)), zap.Error(err))
	}(time.Now())
	err = mw.Next.DeleteRule(id, log)
	return
}
