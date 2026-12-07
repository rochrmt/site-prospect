#!/usr/bin/env bash
# Met à jour le site depuis GitHub et resynchronise les fichiers servis.
# Usage : bash /opt/gsm-site/update.sh
set -e
cd /opt/gsm-site/repo
git pull --ff-only
rsync -a --delete \
  --exclude='.git' --exclude='shots' --exclude='.taste-skill' \
  --exclude='deploy' --exclude='.gitignore' \
  /opt/gsm-site/repo/ /opt/gsm-site/site/
echo "Site synchronisé. Le conteneur nginx sert les fichiers sans redémarrage."
