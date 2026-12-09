#!/bin/bash

export_json() {
  local json_data="$1"
  if [ -n "$json_data" ] && [ "$json_data" != "null" ]; then
    eval "$(echo "$json_data" | node --input-type=module -e '
      import fs from "node:fs";
      try {
        const obj = JSON.parse(fs.readFileSync(0, "utf8"));
        for (const [k, v] of Object.entries(obj)) {
          if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k)) {
            const safeVal = String(v).replace(/'\''/g, "'\''\\'\'''\''");
            console.log(`export ${k}='\''${safeVal}'\''`);
          }
        }
      } catch (e) {
        console.error("JSON Parse Error:", e.message);
      }
    ')"
  fi
}

# 1. Fetch from Secrets Manager if SECRET_NAME is set
if [ -n "$SECRET_NAME" ]; then
  SECRET_RAW=$(curl -s -H "X-Aws-Parameters-Secrets-Token: $AWS_SESSION_TOKEN" \
    "http://localhost:2773/secretsmanager/get?secretId=${SECRET_NAME}")

  SECRET_JSON=$(echo "$SECRET_RAW" | node --input-type=module -e '
    import fs from "node:fs";
    const data = JSON.parse(fs.readFileSync(0, "utf8"));
    console.log(data.SecretString || "");
  ')
  export_json "$SECRET_JSON"
fi

# 2. Fetch from Parameter Store if PARAM_NAME is set
if [ -n "$PARAM_NAME" ]; then
  ENCODED_PARAM=$(node --input-type=module -e "console.log(encodeURIComponent(process.env.PARAM_NAME))")
  PARAM_RAW=$(curl -s -H "X-Aws-Parameters-Secrets-Token: $AWS_SESSION_TOKEN" \
    "http://localhost:2773/systemsmanager/parameters/get?name=${ENCODED_PARAM}&withDecryption=true")

  PARAM_JSON=$(echo "$PARAM_RAW" | node --input-type=module -e '
    import fs from "node:fs";
    const data = JSON.parse(fs.readFileSync(0, "utf8"));
    console.log(data.Parameter?.Value || "");
  ')
  export_json "$PARAM_JSON"
fi

exec "$@"
