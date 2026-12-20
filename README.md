# CloudAtlas

Rotate a globe, choose two regions and simulate a primary outage to compare routing and cost.

[Live application](https://bhargavigudisa.github.io/cloudatlas/) · [Portfolio](https://bhargavigudisa.github.io/)

## What changes during a regional outage?

Choose a primary and standby region. The planner estimates distance using the haversine formula and models round-trip time as 5 ms plus 0.015 ms per kilometer.

```text
Client → Geo projection → Route and capacity model → Cost estimate
```

Toggle a primary outage. The alternate region takes the full workload. The model assumes 730 hours and 20% standby capacity. Prices and latency are illustrative. No cloud resources are created.

## Run locally

Use Node 24+ and Python 3 from this directory.

```sh
npm ci
npm test
npm run build
python -m http.server 8080 --bind 127.0.0.1
```

Visit http://127.0.0.1:8080. The browser runs the application without a backend.
