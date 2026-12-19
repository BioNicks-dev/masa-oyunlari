#!/bin/sh
# Geriye uyum: tüm ortak dosyalar tek yerden kopyalanır (ortak/senkronla.sh).
exec sh "$(dirname "$0")/../ortak/senkronla.sh"
