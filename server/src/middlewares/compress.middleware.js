import { gzip } from "node:zlib";
import { promisify } from "node:util";

const gzipAsync = promisify(gzip);
const MIN = 1024;

// Smaller JSON on the wire, so lists and the dashboard arrive sooner. Tiny replies stay as they are.
export const compressJson = (req, res, next) => {
  if (!String(req.headers["accept-encoding"] || "").includes("gzip")) return next();
  const json = res.json.bind(res);
  res.json = (body) => {
    if (res.headersSent || res.get("Content-Encoding")) return json(body);
    const raw = Buffer.from(JSON.stringify(body));
    if (raw.length < MIN) return json(body);
    gzipAsync(raw).then((zipped) => {
      if (res.headersSent) return;
      res.set("Content-Encoding", "gzip");
      res.set("Vary", "Accept-Encoding");
      res.set("Content-Type", "application/json; charset=utf-8");
      res.set("Content-Length", String(zipped.length));
      res.end(zipped);
    }).catch(() => json(body));
    return res;
  };
  next();
};
