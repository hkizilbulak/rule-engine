package postgre

import (
	"fmt"
	"go.uber.org/zap"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/schema"
	"rule-engine/pkg/config/config"
)

type DB struct {
	Db *gorm.DB
}

func NewDB(c config.PostgreConfig, log *zap.Logger) *DB {
	db, err := initDB(c.Host, c.Port, c.Un, c.Pw, c.Name, c.TablePrefix)
	if err != nil {
		log.Fatal("postgre couldn't open",
			zap.String("host", c.Host),
			zap.String("port", c.Port),
			zap.String("un", c.Un),
			zap.String("pw", "***"),
			zap.String("name", c.Name),
		)
	}
	return &DB{Db: db}
}

func initDB(host string, port string, username string, password string, name string, tablePrefix string) (*gorm.DB, error) {
	dsn := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		host, port, username, password, name)
	return gorm.Open(postgres.Open(dsn), &gorm.Config{NamingStrategy: schema.NamingStrategy{
		TablePrefix:   tablePrefix, // schema name
		SingularTable: false,
	}})
	//asd, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	//asd.AutoMigrate(&model.RuleGroup{}, &model.Rule{})
	//return asd, err
}
