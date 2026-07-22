package request

import "time"

type PaymentCampaignRequest struct {
	Hash            string     `json:"hash"`
	Phone           string     `json:"phone"`
	Categories      []string   `json:"categories"`
	PosProviderType string     `json:"posProviderType"`
	TotalAmount     float32    `json:"totalAmount"`
	PaymentType     string     `json:"paymentType"`
	Card            Card       `json:"card"`
	UsedCampaigns   []Campaign `json:"usedCampaigns"`
}

type Card struct {
	Brand     string `json:"brand"` //Bonus vs
	Business  bool   `json:"business"`
	Type      string `json:"type"`    //credit, debit
	Schema    string `json:"schema"`  // ?
	Issuer    string `json:"issuer"`  //akbank ykb vs
	Country   string `json:"country"` //tr
	BinNumber string `json:"binNumber"`
}

type Campaign struct {
	Id       int64     `json:"id"`
	Name     string    `json:"name"`
	UsedTime time.Time `json:"usedTime"`
}

func (request *PaymentCampaignRequest) UsedCount(ruleId int64) int {
	count := 0
	for _, campaign := range request.UsedCampaigns {
		if campaign.Id == ruleId {
			count++
		}
	}
	return count
}

func (request *PaymentCampaignRequest) CategoriesNotIn(excludedCategories ...string) bool {
	for _, category := range request.Categories {
		for _, excludedCategory := range excludedCategories {
			if excludedCategory == category {
				return false
			}
		}
	}
	return true
}
