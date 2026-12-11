
#!/bin/bash

# ======================================================
# NovaMart Lambda Environment Wrapper
# Fetches shared secrets and service-specific parameters
# from AWS Secrets Manager and SSM Parameter Store.
# ======================================================

export_json() {
  local json_data="$1"

  if [ -z "$json_data" ] || [ "$json_data" = "null" ]; then
    return 0
  fi

  eval "$(printf '%s' "$json_data" | node --input-type=module -e '
    import fs from "node:fs";

    try {
      const obj = JSON.parse(fs.readFileSync(0, "utf8"));

      for (const [key, value] of Object.entries(obj)) {
        if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
          const safeValue = String(value ?? "").replace(/'\''/g, "'\''\\'\'''\''");
          console.log(`export ${key}='\''${safeValue}'\''`);
        }
      }
    } catch (error) {
      console.error("JSON Parse Error:", error.message);
      process.exit(1);
    }
  ')" || return 1
}

# ======================================================
# 1. Fetch shared configuration from Secrets Manager
# ======================================================

if [ -n "$SECRET_NAME" ]; then

  SECRET_RAW=$(curl -sf \
    -H "X-Aws-Parameters-Secrets-Token: $AWS_SESSION_TOKEN" \
    "http://localhost:2773/secretsmanager/get?secretId=${SECRET_NAME}") || {
      echo "ERROR: Failed to fetch secret: $SECRET_NAME" >&2
      exit 1
    }

  SECRET_JSON=$(printf '%s' "$SECRET_RAW" | node --input-type=module -e '
    import fs from "node:fs";

    const data = JSON.parse(fs.readFileSync(0, "utf8"));
    process.stdout.write(data.SecretString || "");
  ') || exit 1

  export_json "$SECRET_JSON" || exit 1
fi

# ======================================================
# 2. Fetch service-specific configuration from SSM
# ======================================================

if [ -n "$PARAM_NAME" ]; then

  ENCODED_PARAM=$(node --input-type=module -e '
    console.log(encodeURIComponent(process.env.PARAM_NAME));
  ') || exit 1

  PARAM_RAW=$(curl -sf \
    -H "X-Aws-Parameters-Secrets-Token: $AWS_SESSION_TOKEN" \
    "http://localhost:2773/systemsmanager/parameters/get?name=${ENCODED_PARAM}&withDecryption=true") || {
      echo "ERROR: Failed to fetch SSM parameter: $PARAM_NAME" >&2
      exit 1
    }

  PARAM_JSON=$(printf '%s' "$PARAM_RAW" | node --input-type=module -e '
    import fs from "node:fs";

    const data = JSON.parse(fs.readFileSync(0, "utf8"));
    process.stdout.write(data.Parameter?.Value || "");
  ') || exit 1

  export_json "$PARAM_JSON" || exit 1
fi

# ======================================================
# 3. Start Lambda runtime
# ======================================================

exec "$@"
