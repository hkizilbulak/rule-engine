package config

import (
"bytes"
"fmt"
"github.com/spf13/viper"
"io"
"net/http"
"os"
"reflect"
"strconv"
"strings"
)

type (
LogConfig struct{}

PostgreConfig struct {
Host        string `mapstructure:"host"`
Port        string `mapstructure:"port"`
Un          string `mapstructure:"un"`
Pw          string `mapstructure:"pw"`
Name        string `mapstructure:"name"`
TablePrefix string `mapstructure:"table-prefix"`
}

ServerConfig struct {
Port string `mapstructure:"port"`
}

CampaignConfig struct {
GroupName string `mapstructure:"rule-group-name"`
Version   int    `mapstructure:"version"`
}

AppConfig struct {
Postgre  PostgreConfig  `mapstructure:"postgre"`
Server   ServerConfig   `mapstructure:"app-server"`
Campaign CampaignConfig `mapstructure:"campaign"`
Log      LogConfig      `mapstructure:"log"`
}
)

const defaultConfigPath = "resource"
const defaultConfigFileName = "application"
const defaultConfigFileType = "yaml"

func NewConfig(env string) *Config {
	appConfig := &AppConfig{}
	appConfig.readConfig(env)
	fmt.Printf("Configuration has read; %v", appConfig)
	return &Config{appConfig}
}

func addKeysToViper(v *viper.Viper) {
	var reply interface{} = AppConfig{}
	t := reflect.TypeOf(reply)
	keys := getAllKeys(t)
	for _, key := range keys {
		v.SetDefault(key, "")
	}
}

func getAllKeys(t reflect.Type) []string {
	var result []string
	for i := 0; i < t.NumField(); i++ {
		f := t.Field(i)
		n := strings.ToUpper(f.Tag.Get("mapstructure"))
		if reflect.Struct == f.Type.Kind() {
			subKeys := getAllKeys(f.Type)
			for _, k := range subKeys {
				result = append(result, n+"."+k)
			}
		} else {
			result = append(result, n)
		}
	}
	return result
}

func (c *AppConfig) readConfig(env string) {
	fmt.Println("Configuration read has started...")
	var v *viper.Viper
	if len(env) > 0 {
		fmt.Println("Configuring " + env + " from environment values")
		if env == "DOCKER" {
			v = c.readFromEnv(env)
		} else {
			v = c.readFromConfigServer(env)
		}
	} else {
		v = c.readFromLocalAppYml(env)
	}
	unmarshallErr := v.Unmarshal(c)
	if unmarshallErr != nil {
		panic("Couldn't parse configuration terminating.. \n" + unmarshallErr.Error())
	}
}

func (c *AppConfig) readFromLocalAppYml(env string) *viper.Viper {
	fmt.Println("Configuring default values from projects")
	v := viper.New()
	v.SetConfigName(defaultConfigFileName)
	v.SetTypeByDefaultValue(true)
	v.SetConfigType(defaultConfigFileType)
	v.AddConfigPath("./" + defaultConfigPath)
	readConfigErr := v.ReadInConfig()
	if readConfigErr != nil {
		panic("Couldn't load application config, terminating.. \n" + readConfigErr.Error())
	}
	fmt.Println("Reading " + env + " configuration")
	return v
}

func (c *AppConfig) readFromConfigServer(env string) *viper.Viper {
	v := viper.New()
	rca, rcu, rcp := readEnvVar()
	rca = strings.ReplaceAll(rca, "[ENV]", strings.ToLower(env))
	fmt.Println("CONFIG URL " + rca)
	req, err := http.NewRequest("GET", rca, nil)
	if err != nil {
		fmt.Println("Centralized Config request env read problem; " + err.Error())
	}
	req.SetBasicAuth(rcu, rcp)
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		fmt.Println("Centralized Config env read problem; " + err.Error())
	}
	defer func(Body io.ReadCloser) {
		err := Body.Close()
		if err != nil {
			fmt.Println("Centralized Config defer close error; " + err.Error())
		}
	}(resp.Body)
	if resp.StatusCode == http.StatusOK {
		bodyBytes, err := io.ReadAll(resp.Body)
		if err != nil {
			fmt.Println("Centralized Config read response error; " + err.Error())
		}
		v.SetConfigType(defaultConfigFileType)
		v.ReadConfig(bytes.NewBuffer(bodyBytes))
	} else {
		fmt.Println("Centralized Config http call not success; " + strconv.Itoa(resp.StatusCode))
	}
	return v
}

func (c *AppConfig) readFromEnv(env string) *viper.Viper {
	v := viper.New()
	addKeysToViper(v)
	v.SetEnvPrefix(env)
	v.AutomaticEnv()
	return v
}

func readEnvVar() (string, string, string) {
	rca, readed := os.LookupEnv("REMOTE_CONFIG_ADDRESS")
	if !readed {
		fmt.Println("REMOTE_CONFIG_ADDRESS env parameter should be given")
	}
	rcu, readed := os.LookupEnv("REMOTE_CONFIG_USERNAME")
	if !readed {
		fmt.Println("REMOTE_CONFIG_USERNAME env parameter should be given")
	}
	rcp, readed := os.LookupEnv("REMOTE_CONFIG_PASSWORD")
	if !readed {
		fmt.Println("REMOTE_CONFIG_PASSWORD env parameter should be given")
	}
	return rca, rcu, rcp
}

type Config struct {
	*AppConfig
}
