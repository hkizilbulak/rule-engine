package response

type PaymentCampaignResponse struct {
	Campaigns []Campaign `json:"campaigns"`
}

type Campaign struct {
	Id          int64    `json:"id"`
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Version     int64    `json:"version"`
	Actions     []Action `json:"actions"`
}

type Action struct {
	Order  int64             `json:"order"`
	Name   string            `json:"name"`
	Params map[string]string `json:"params"`
}

func (response *PaymentCampaignResponse) AddCampaign(ruleId int64, ruleName string, description string, version int64) {
	response.Campaigns = append(response.Campaigns, Campaign{ruleId, ruleName, description, version, make([]Action, 0)})
}

func (response *PaymentCampaignResponse) AddAction(ruleId int64, order int64, name string, params ...string) {
	for i, v := range response.Campaigns {
		if v.Id == ruleId {
			var m = map[string]string{}
			for j := 0; j < len(params); j = j + 2 {
				m[params[j]] = params[j+1]
			}
			response.Campaigns[i].Actions = append(response.Campaigns[i].Actions, Action{order, name, m})
		}
	}
}
