# Image to Three.js miner

Generates a Three.js module for each prompt image through the competition witness: one draft, then rewrites and
edits checked against renders of the module next to the photo, and a final pick, within the per-prompt budget. The
plan is `ACTIVE_PLAN` in `miner404/versions.py`.

Pose steps:
- The module's wrapper pitches a low object (height under half its width or depth, unless it is long and thin) 15
  degrees toward the front cameras, and a very flat one 30 degrees. The system text tells the model about the
  15-degree pitch.
- 22 or 30 degrees replace 15 when that angle's level front outline matches the object's outline in the photo
  clearly better (`miner404/angle.py`; renders and arithmetic, no model call).
- A low object still at 15 degrees after that check is shipped at 22 degrees (`raise_low` in `miner404/angle.py`,
  applied to the module `run()` returns); drafts are built and compared at 15.
- When the photo clearly shows the object from above, a mid-height object (height from half to 0.7 of its width
  or depth) gets a pitch line too, at the angle that matches the photo (`miner404/tiltpick.py`; renders and
  arithmetic, no model call).
- A thin flat piece that the photo shows face-on (a disc, plate or coin; checked with two renders, the photo's
  outline and one model question) is built standing on its edge with its broad face to the front: the system
  text for the rounds that follow says so.

Entry point: `main.py` -> `async generate(image, seed, witness) -> str | None`.

## Live run

```sh
uv venv --python 3.13 .venv-live
uv pip install --python .venv-live/bin/python -r requirements.txt
git clone --branch miner-runtime-v0.1.5 --depth 1 https://github.com/404-Repo/404-gen-subnet.git ../404-sdk
```

Create `witness.json` next to `main.py`, with `witness_url` set to `https://witness.subnet404.xyz` and
`proof_parameters` set to the absolute path of `404-sdk/witness-server/verifier/params`. Then:

```sh
.venv-live/bin/python main.py --prompts prompts.txt --seed PUBLISHED_SEED --wallet-name NAME --wallet-hotkey HOTKEY
```

## Credits

Built on the public submission bottleneck-earbud/sanderling-beck-syke and the line it forks (every523Thing/finch33
and earlier rounds). `miner404/patch.py` and the SEARCH/REPLACE edit format come from kaito0311/3d-gen-sub (MIT
License, see `NOTICE.md`).
