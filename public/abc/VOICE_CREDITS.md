# English voice recordings

The optional neural pronunciation bank is synthesized locally with [Piper](https://github.com/OHF-Voice/piper1-gpl). Only the generated MP3 assets are incorporated into the game; no Piper code, model weights, or inference service is distributed with the web app.

The selected US English, medium-quality Piper voice models are published in [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices):

- **LJ Speech (female)** — [model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD); [LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/) (public domain).
- **Kristin (female)** — [model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/kristin/medium/MODEL_CARD); recordings from LibriVox, listed as public domain.
- **Norman (male)** — [model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/norman/medium/MODEL_CARD); recordings from LibriVox, listed as public domain.

HFC Male was not selected for this build because its model card describes a noncommercial/share-alike training-data license.

The basic offline voice is generated with FFmpeg's Flite voice and retained as a fallback.

Model attribution and publicly stated dataset terms were checked, but no legal determination about the rights to every generated recording or international distribution is made here.

## Additional learning-language voice models

The developer generator uses the following voice models, with model-card
provenance recorded before generating any bundled audio:

- Spanish (Spain): [CarlFM, x_low](https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_ES/carlfm/x_low/MODEL_CARD). [CarlFM public-domain speech datasets](https://github.com/carlfm01/my-speech-datasets); the model card lists the dataset as public domain, 16 kHz, and training from scratch. Replaces the earlier Ald voice during owner testing.
- French (France): [SIWIS, medium](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD). Yamagishi, Junichi; Honnet, Pierre-Edouard; Garner, Philip; Lazaridis, Alexandros (2017), *The SIWIS French Speech Synthesis Database, 2016*, University of Edinburgh, Centre for Speech Technology Research, [DOI:10.7488/ds/1705](https://doi.org/10.7488/ds/1705), model card lists [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Fine-tuned from Hi-Fi TTS reader 92. The game audio is synthesized, not an unchanged dataset excerpt.
- German (Germany): [Thorsten, medium](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/medium/MODEL_CARD). [Thorsten Voice](https://github.com/thorstenMueller/Thorsten-Voice), model card lists CC0; fine-tuned from RDH (CC0).

These voices were selected for the test build from their model-card language,
quality and dataset-license information. Listening accuracy still needs testing.
