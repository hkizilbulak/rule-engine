package api

import (
	"encoding/json"
	"io"
	"net/http"
	"rule-engine/pkg/model"
	"rule-engine/pkg/model/paymentCampaign/request"
	"rule-engine/pkg/service"
	"strconv"

	"go.uber.org/zap"

	"github.com/gorilla/mux"
)

type CampaignApi struct {
	CampaignService service.ICampaignService
	Log             *zap.Logger
}

func NewCampaignApi(svc service.ICampaignService, log *zap.Logger) CampaignApi {
	return CampaignApi{CampaignService: svc, Log: log}
}

// GET /api/v1/campaigns/rules
func (p CampaignApi) ListRules(w http.ResponseWriter, r *http.Request) {
	rules, err := p.CampaignService.ListRules(p.Log)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, err.Error())
		return
	}
	respondWithJSON(w, http.StatusOK, rules)
}

// POST /api/v1/campaigns/rules
func (p CampaignApi) CreateRule(w http.ResponseWriter, r *http.Request) {
	body, _ := io.ReadAll(r.Body)
	var rule model.Rule
	if err := json.Unmarshal(body, &rule); err != nil {
		respondWithError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := p.CampaignService.CreateRule(&rule, p.Log); err != nil {
		respondWithError(w, http.StatusInternalServerError, err.Error())
		return
	}
	respondWithJSON(w, http.StatusCreated, rule)
}

// PUT /api/v1/campaigns/rules/{id}
func (p CampaignApi) UpdateRule(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.ParseInt(vars["id"], 10, 64)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "invalid id")
		return
	}
	body, _ := io.ReadAll(r.Body)
	var rule model.Rule
	if err := json.Unmarshal(body, &rule); err != nil {
		respondWithError(w, http.StatusBadRequest, err.Error())
		return
	}
	rule.ID = id
	if err := p.CampaignService.UpdateRule(&rule, p.Log); err != nil {
		respondWithError(w, http.StatusInternalServerError, err.Error())
		return
	}
	respondWithJSON(w, http.StatusOK, rule)
}

// DELETE /api/v1/campaigns/rules/{id}
func (p CampaignApi) DeleteRule(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.ParseInt(vars["id"], 10, 64)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "invalid id")
		return
	}
	if err := p.CampaignService.DeleteRule(id, p.Log); err != nil {
		respondWithError(w, http.StatusInternalServerError, err.Error())
		return
	}
	respondWithJSON(w, http.StatusOK, map[string]string{"message": "deleted"})
}

// GET /api/v1/campaigns/rules/reload
func (p CampaignApi) ReloadRules(w http.ResponseWriter, r *http.Request) {
	if err := p.CampaignService.Reload(p.Log); err != nil {
		respondWithError(w, http.StatusInternalServerError, err.Error())
		return
	}
	respondWithJSON(w, http.StatusOK, map[string]string{"message": "rules reloaded"})
}

// POST /api/v1/campaigns/check
func (p CampaignApi) Check(w http.ResponseWriter, r *http.Request) {
	body, _ := io.ReadAll(r.Body)
	var req request.PaymentCampaignRequest
	if err := json.Unmarshal(body, &req); err != nil {
		respondWithError(w, http.StatusBadRequest, err.Error())
		return
	}
	resp, err := p.CampaignService.Check(req, p.Log)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, err.Error())
		return
	}
	respondWithJSON(w, http.StatusOK, resp)
}

func respondWithJSON(w http.ResponseWriter, code int, payload interface{}) {
	response, _ := json.Marshal(payload)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	w.Write(response)
}

func respondWithError(w http.ResponseWriter, code int, message string) {
	respondWithJSON(w, code, map[string]string{"error": message})
}
