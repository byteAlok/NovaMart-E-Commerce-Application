
import os
import stat
import zipfile

# ======================================================
# NovaMart Lambda Layer ZIP Generator
# Source: bin/wrapper.sh
# Output: env-wrapper-layer.zip
# Permission: 755
# Automatically overwrites existing ZIP
# ======================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

SOURCE_FILE = os.path.join(BASE_DIR, "bin", "wrapper.sh")
ZIP_FILE = os.path.join(BASE_DIR, "env-wrapper-layer.zip")

# Check wrapper file
if not os.path.isfile(SOURCE_FILE):
    raise FileNotFoundError(f"Wrapper file not found: {SOURCE_FILE}")

# Set executable permission (755)
os.chmod(SOURCE_FILE, 0o755)

# Create or overwrite ZIP
with zipfile.ZipFile(ZIP_FILE, "w", compression=zipfile.ZIP_DEFLATED) as zipf:

    info = zipfile.ZipInfo("bin/wrapper.sh")
    info.create_system = 3
    info.external_attr = (stat.S_IFREG | 0o755) << 16
    info.compress_type = zipfile.ZIP_DEFLATED

    with open(SOURCE_FILE, "rb") as file:
        zipf.writestr(info, file.read())

print("Lambda Layer ZIP created successfully!")
print("Source: bin/wrapper.sh")
print("Output: env-wrapper-layer.zip")
print("Permission: 755")
