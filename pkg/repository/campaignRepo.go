package repository

import (
"gorm.io/gorm"
"rule-engine/pkg/model"
"time"
)

type CampaignRepository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) *CampaignRepository {
	return &CampaignRepository{db: db}
}

func (p *CampaignRepository) ActiveRules() ([]model.Rule, error) {
	var rules []model.Rule
	now := time.Now()
	err := p.db.
		Where("deleted_at IS NULL AND validity_start_date <= ? AND validity_finish_date >= ?", now, now).
		Find(&rules).Error
	return rules, err
}

func (p *CampaignRepository) AllRules() ([]model.Rule, error) {
	var rules []model.Rule
	err := p.db.Where("deleted_at IS NULL").Find(&rules).Error
	return rules, err
}

func (p *CampaignRepository) CreateRule(rule *model.Rule) error {
	rule.Version = 1
	now := time.Now()
	rule.CreatedAt = now
	rule.UpdatedAt = now
	return p.db.Create(rule).Error
}

func (p *CampaignRepository) UpdateRule(rule *model.Rule) error {
	var existing model.Rule
	if err := p.db.Where("id = ? AND deleted_at IS NULL", rule.ID).First(&existing).Error; err != nil {
		return err
	}
	rule.Version = existing.Version + 1
	rule.CreatedAt = existing.CreatedAt
	rule.UpdatedAt = time.Now()
	return p.db.Save(rule).Error
}

func (p *CampaignRepository) DeleteRule(id int64) error {
	return p.db.Where("id = ?", id).Delete(&model.Rule{}).Error
}
