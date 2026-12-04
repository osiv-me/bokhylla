# Bokhylla

Ritningsunderlag för en bokhylla, publicerat som statisk sajt på GitHub Pages:
**https://osiv-me.github.io/bokhylla/**

Varje alternativ har tre delar:

1. **Visualisering** – 3D-vy med olika vinklar, dörrar och lådor går att öppna/stänga.
2. **Ritning** – helhetsvyer med mått och detaljritningar.
3. **Kapningslista** – alla delar som ska kapas, per material (kan laddas ner som CSV).

Delar som inte är klara markeras och döljs för snickaren.

## Köra lokalt

```bash
python3 -m http.server 8417 --directory site
```

Öppna http://localhost:8417. Kontrollera modellerna med `node scripts/kontrollera.mjs`.

Mer om struktur och arbetssätt: [AGENTS.md](AGENTS.md) och [docs/](docs/).
