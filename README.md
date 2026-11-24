# shopledger-media

Public image queue for Lew's Instagram accounts. Instagram's API only publishes images it can download from a public URL, so finished posts live here.

**Only finished marketing images go in this repo. It is public.** No screenshots showing real customers' details, no drafts, nothing private.

## Layout

```
<instagram handle>/
  YYYY-MM-DD-a.jpg    3:00 PM Madrid slot (Shop Ledger: screenshot explainer)
  YYYY-MM-DD-a.json
  YYYY-MM-DD-b.jpg    9:00 PM Madrid slot (Shop Ledger: marketing post)
  YYYY-MM-DD-b.json
tools/tojpeg.mjs      PNG -> JPEG converter used by the post maker
```

Each `.json`:

```json
{
  "account": "shop_ledger",
  "slot": "2026-11-25-a",
  "publish_at": "2026-11-25T15:00:00+01:00",
  "image": "shop_ledger/2026-11-25-a.jpg",
  "caption": "Exact caption as it should appear on Instagram",
  "alt_text": "One sentence describing the image",
  "type": "explainer",
  "headline": "Headline on the image"
}
```

## Who does what

- **Post maker** (scheduled task, every 3 days, on Lew's PC): writes and renders the posts from the kit in `Documents\GitHub\shopledger-marketing\instagram`, converts them to JPEG, and pushes them here.
- **Publisher** (scheduled task, 14:53 and 20:53 Madrid, in the cloud): publishes the slot's post through the Windsor.ai Instagram connector and records it in the project doc `claude/instagram-publish-log.md`.

To stop a post from going out, delete its `.json` file here before its slot.
