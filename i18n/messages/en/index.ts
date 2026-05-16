import nav from "./nav.json";
import footer from "./footer.json";
import home from "./home.json";
import about from "./about.json";
import verify from "./verify.json";
import registry from "./registry.json";
import certificate from "./certificate.json";
import dashboard from "./dashboard.json";
import auth from "./auth.json";
import apply from "./apply.json";
import admin from "./admin.json";
import qr from "./qr.json";
import common from "./common.json";

const messages = {
  nav,
  footer,
  home,
  about,
  verify,
  registry,
  certificate,
  dashboard,
  auth,
  apply,
  admin,
  qr,
  common,
} as const;

export default messages;
export type Messages = typeof messages;
