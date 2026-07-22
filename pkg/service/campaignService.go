package service

import (
"fmt"
"github.com/hyperjumptech/grule-rule-engine/ast"
"github.com/hyperjumptech/grule-rule-engine/builder"
"github.com/hyperjumptech/grule-rule-engine/engine"
"github.com/hyperjumptech/grule-rule-engine/pkg"
"go.uber.org/zap"
"rule-engine/pkg/model"
"rule-engine/pkg/model/paymentCampaign/request"
"rule-engine/pkg/model/paymentCampaign/response"
"rule-engine/pkg/repository"
"strconv"
"sync"
)

const knowledgeBaseName = "payment-campaigns"
const knowledgeBaseVersion = "1.0"

type ICampaignService interface {
	Reload(log *zap.Logger) error
	Check(trx request.PaymentCampaignRequest, log *zap.Logger) (response.PaymentCampaignResponse, error)
	ListRules(log *zap.Logger) ([]model.Rule, error)
	CreateRule(rule *model.Rule, log *zap.Logger) error
	UpdateRule(rule *model.Rule, log *zap.Logger) error
	DeleteRule(id int64, log *zap.Logger) error
}

type CampaignService struct {
	mu                 sync.RWMutex
	knowledgeBase      *ast.KnowledgeBase
	CampaignRepository *repository.CampaignRepository
}

func NewCampaignService(p *repository.CampaignRepository, l *zap.Logger) ICampaignService {
	svc := &CampaignService{CampaignRepository: p}
	if err := svc.Reload(l); err != nil {
		l.Warn("Initial rule load failed", zap.Error(err))
	}
	return CampaignLoggingMiddleware{Logger: l, Next: svc}
}

func (s *CampaignService) Reload(log *zap.Logger) error {
	rules, err := s.CampaignRepository.ActiveRules()
	if err != nil {
		return err
	}

	knowledgeLibrary := ast.NewKnowledgeLibrary()
	ruleBuilder := builder.NewRuleBuilder(knowledgeLibrary)

	for _, rule := range rules {
		err = ruleBuilder.BuildRuleFromResource(
knowledgeBaseName,
knowledgeBaseVersion,
pkg.NewBytesResource([]byte(rule.Rule)),
)
		if err != nil {
			log.Warn(fmt.Sprintf("Rule skipped [%s]: %v", rule.ShortDescription, err))
		}
	}

	kb, _ := knowledgeLibrary.NewKnowledgeBaseInstance(knowledgeBaseName, knowledgeBaseVersion)

	s.mu.Lock()
	s.knowledgeBase = kb
	s.mu.Unlock()

	log.Info("Rules reloaded", zap.Int("count", len(rules)))
	return nil
}

func (s *CampaignService) Check(trx request.PaymentCampaignRequest, log *zap.Logger) (response.PaymentCampaignResponse, error) {
	s.mu.RLock()
	kb := s.knowledgeBase
	s.mu.RUnlock()

	dataCtx := ast.NewDataContext()
	var resp response.PaymentCampaignResponse

	if err := dataCtx.Add("response", &resp); err != nil {
		return resp, err
	}
	if err := dataCtx.Add("request", &trx); err != nil {
		return resp, err
	}

	gruleEngine := engine.NewGruleEngine()
	err := gruleEngine.Execute(dataCtx, kb)
	return resp, err
}

func (s *CampaignService) ListRules(log *zap.Logger) ([]model.Rule, error) {
	return s.CampaignRepository.AllRules()
}

func (s *CampaignService) CreateRule(rule *model.Rule, log *zap.Logger) error {
	return s.CampaignRepository.CreateRule(rule)
}

func (s *CampaignService) UpdateRule(rule *model.Rule, log *zap.Logger) error {
	return s.CampaignRepository.UpdateRule(rule)
}

func (s *CampaignService) DeleteRule(id int64, log *zap.Logger) error {
	return s.CampaignRepository.DeleteRule(id)
}

func (s *CampaignService) versionStr() string {
	return strconv.Itoa(0)
}
