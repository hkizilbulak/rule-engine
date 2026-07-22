package model

import (
	"database/sql/driver"
	"fmt"
	"time"

	"gorm.io/gorm"
)

type Date struct {
	time.Time
}

func (d *Date) UnmarshalJSON(b []byte) error {
	s := string(b)
	if len(s) >= 2 && s[0] == '"' {
		s = s[1 : len(s)-1]
	}
	if s == "null" || s == "" {
		return nil
	}
	if t, err := time.Parse(time.RFC3339, s); err == nil {
		d.Time = t
		return nil
	}
	if t, err := time.Parse("2006-01-02", s); err == nil {
		d.Time = t
		return nil
	}
	return fmt.Errorf("gecersiz tarih formati: %s", s)
}

func (d Date) MarshalJSON() ([]byte, error) {
	if d.IsZero() {
		return []byte("null"), nil
	}
	return []byte(`"` + d.Time.Format("2006-01-02") + `"`), nil
}

func (d Date) Value() (driver.Value, error) {
	if d.IsZero() {
		return nil, nil
	}
	return d.Time, nil
}

func (d *Date) Scan(value interface{}) error {
	if value == nil {
		return nil
	}
	if t, ok := value.(time.Time); ok {
		d.Time = t
		return nil
	}
	return fmt.Errorf("Date.Scan: beklenmeyen tip %T", value)
}

type Rule struct {
	ID                 int64          `gorm:"column:id;primaryKey" json:"id"`
	ShortDescription   string         `gorm:"column:short_description" json:"shortDescription"`
	Description        string         `gorm:"column:description" json:"description"`
	Version            int64          `gorm:"column:version" json:"version"`
	Rule               string         `gorm:"column:rule" json:"rule"`
	ValidityStartDate  *Date          `gorm:"column:validity_start_date" json:"validityStartDate"`
	ValidityFinishDate *Date          `gorm:"column:validity_finish_date" json:"validityFinishDate"`
	CreatedAt          time.Time      `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt          time.Time      `gorm:"column:updated_at" json:"updatedAt"`
	DeletedAt          gorm.DeletedAt `gorm:"column:deleted_at" json:"deletedAt,omitempty"`
}
