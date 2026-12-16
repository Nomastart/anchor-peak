# Anchor Peak / 一钉登顶

A minimalist geometric mountain-climbing game built for **WeChat Mini Games** and cross-platform web / **YouTube Playables** expansion.

## Core Gameplay
- **Auto-Sweep Aim & 3 Rope Lengths (Short / Medium / Long)**: Tap when the sweeping anchor line aligns with a floating peak rock. Longer ropes stretch thinner with taut tension and let you clear extreme gaps.
- **Timing-Bar Leap**: Once your piton locks in, tap inside the green zone on the timing bar to leap along the rope (shorter rope = wider green zone; longer rope = narrower, high-risk high-reward window).
- **Dynamic Rocks**: Solid crags, precision small rocks (`+1` piton), crumbling cracked rocks, and moving floating rocks.
- **Mid-Mountain Camp Upgrades**: Choose 1 of 3 upgrades (`Thicker Rope`, `+5 Pitons`, `Heal / Max HP`).
- **10 Levels & 5 World-Peak Atlas Cards**: Clear stages 1–4 to collect scenic fragments and conquer every 5th-stage Boss Peak to assemble the full Mountain Atlas Card.

## Run Locally
### Browser Preview
```bash
python3 -m http.server 8788
# Open http://localhost:8788/preview.html
```

### WeChat Developer Tools
1. Open **微信开发者工具** → Import this folder.
2. Replace `"appid": "touristappid"` in `project.config.json` with your WeChat Mini Game `AppID`.
