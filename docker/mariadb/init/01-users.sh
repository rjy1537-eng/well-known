#!/bin/bash
# 최초 기동 때 한 번 실행된다 (mariadb 공식 이미지 initdb). DDL·DML 계정을 분리한다.
# wk_ddl 은 prisma migrate dev 의 shadow DB 생성 때문에 전역 권한이 필요하다 — 로컬 전용.
set -euo pipefail

mariadb -uroot -p"${MARIADB_ROOT_PASSWORD}" <<SQL
CREATE USER IF NOT EXISTS 'wk_ddl'@'%' IDENTIFIED BY '${MARIADB_DDL_PASSWORD}';
GRANT ALL PRIVILEGES ON *.* TO 'wk_ddl'@'%';

CREATE USER IF NOT EXISTS 'wk_app'@'%' IDENTIFIED BY '${MARIADB_APP_PASSWORD}';
GRANT SELECT, INSERT, UPDATE, DELETE ON \`${MARIADB_DATABASE}\`.* TO 'wk_app'@'%';

FLUSH PRIVILEGES;
SQL
