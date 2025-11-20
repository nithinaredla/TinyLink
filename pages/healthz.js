// pages/healthz.js
export default function handler(req, res) {
  // This default file will be used by Next.js page routing. For API-like behavior we can use getServerSideProps,
  // but simpler: render a JSON response on page load via getServerSideProps.
  return null;
}

export async function getServerSideProps({ res }) {
  res.setHeader("Content-Type", "application/json");
  const body = { ok: true, version: process.env.APP_VERSION || "1.0" };
  res.statusCode = 200;
  res.end(JSON.stringify(body));
  return { props: {} };
}
