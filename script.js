"use strict";

/* Clickjacking guard: a meta CSP cannot stop framing, so a framed copy of the site hides itself */
try { if (window.top !== window.self) { document.documentElement.style.display = "none"; try { window.top.location = window.self.location; } catch (e2) {} } } catch (e) { document.documentElement.style.display = "none"; }

/* Old iPhones (before iOS 15.4) have no <dialog>.showModal(): add a simple fallback so booking still works */
(function dialogFallback() {
  if (typeof HTMLDialogElement === "function" && HTMLDialogElement.prototype.showModal) return;
  document.documentElement.classList.add("no-dialog");
  document.querySelectorAll("dialog").forEach((dlg) => {
    Object.defineProperty(dlg, "open", { get() { return dlg.hasAttribute("open"); } });
    dlg.showModal = () => dlg.setAttribute("open", "");
    dlg.close = () => { if (dlg.hasAttribute("open")) { dlg.removeAttribute("open"); dlg.dispatchEvent(new Event("close")); } };
  });
})();

/* =====================================================================
   EDITABLE CONFIGURATION: change values here, the whole page updates.
   Everything below marked SAMPLE is demonstration data, not confirmed
   by the laboratory. Replace it before launch.
   ===================================================================== */
const BUSINESS_INFO = {
  name: "Shiva Sathvika Diagnostic Lab & X-ray Imaging",
  location: "Chikkaballapur, Karnataka, India",
  hours: "Monday–Saturday, 7:00 AM–8:30 PM; Sunday, 7:00 AM–2:30 PM",
  openFrom: "07:00",
  openTo: "20:30"
};
const PHONE_NUMBER = "8217654091";
const WHATSAPP_NUMBER = "918217654091";   // Digits only with country code. Empty = disabled.
const SETTINGS = {
  reportHours: 24,                                   // SAMPLE target, confirm with lab
  collectionArea: "Within 5 km of the lab",
  collectionHours: "To be confirmed by the lab",     // REPLACE with real timings
  slotsPerDay: 50                                    // home-collection slots per day (today + tomorrow only)
};

const SINCE_YEAR = 1992;
const CATS = { H:"Haematology", U:"Urine Analysis", S:"Stool Analysis", B:"Bio-chemistry", L:"Lipid Profile", V:"Liver Function", O:"Hormones", R:"Serology", M:"Microbiology" };
const SAMPLE_BY_CAT = { H:"Blood", U:"Urine", S:"Stool", B:"Blood", L:"Blood", V:"Blood", O:"Blood", R:"Blood", M:"As named in the test" };

// Test catalogue. Row: [name, category, plain-language description, preparation (optional), sample (optional)].
// Prices are intentionally NOT stored or shown. Preparation shown is general guidance: the lab confirms for your case.
const TEST_ROWS = [
  ["HB%","H","Measures haemoglobin, the part of red blood cells that carries oxygen. Low levels can mean anaemia."],
  ["RBC Count","H","Counts the red blood cells that carry oxygen around your body."],
  ["WBC Count","H","Counts white blood cells, which fight infection. A high count often points to infection or inflammation."],
  ["D.C. (Differential Count)","H","Shows the share of each type of white blood cell. Helps find the cause of infection, allergy or other problems."],
  ["ESR","H","Shows how fast red cells settle in a tube of blood. A raised value is a general sign of inflammation in the body."],
  ["AEC (Absolute Eosinophil Count)","H","Counts eosinophils, white cells that rise in allergies, asthma and some worm infections."],
  ["CBC","H","Complete Blood Count: a broad check of red cells, white cells and platelets. Often the first test a doctor asks for."],
  ["PCV","H","Packed Cell Volume: the percentage of your blood made up of red cells."],
  ["MCV","H","The average size of your red blood cells. Helps tell the type of anaemia."],
  ["MCH","H","The average amount of haemoglobin in each red blood cell."],
  ["MCHC","H","How concentrated the haemoglobin is inside your red blood cells."],
  ["BT (Bleeding Time)","H","How long a tiny cut takes to stop bleeding. Checks how well platelets and blood vessels work."],
  ["CT (Clotting Time)","H","How long blood takes to clot. Checks your blood's ability to form a clot."],
  ["Platelet Count","H","Counts platelets, the cells that help blood clot. Important in dengue and bleeding problems."],
  ["PT with INR","H","Shows how quickly your blood clots. Used to monitor blood-thinner medicines and to check clotting and liver health."],
  ["Reticulocyte Count","H","Counts young red blood cells to show how well the bone marrow is making new red cells."],
  ["LE Cell Phenomenon","H","A blood smear test once used to help detect lupus (SLE), an autoimmune condition."],
  ["Peripheral Smear","H","Blood is viewed under a microscope to check the shape and look of blood cells. Helps find anaemia, infection and blood disorders."],
  ["Malarial Parasites","H","Looks for malaria parasites in a blood smear under the microscope. Malaria is a mosquito-borne fever illness."],
  ["Blood Group & Rh","H","Finds your ABO blood group and whether you are Rh positive or negative. Needed for transfusions and in pregnancy."],
  ["Dengue NS1, IgM, IgG","H","Detects the dengue virus and your body's antibodies against it. Dengue is a mosquito-borne fever with low platelets."],
  ["Pf / Pv (Malaria)","H","A rapid test for the two common malaria parasites, P. falciparum (Pf) and P. vivax (Pv). Malaria causes fever with chills."],
  ["Urine Sugar","U","Checks for sugar (glucose) in urine, which can be a sign of diabetes."],
  ["Urine Albumin","U","Checks for the protein albumin in urine. Protein in urine can point to kidney problems."],
  ["Urine Microscopy","U","Looks at urine under a microscope for pus cells, red cells, crystals and germs. Helps find urine infection and stones."],
  ["Bile Salt","U","Checks urine for bile salts, which can appear in some liver and bile duct problems."],
  ["Bile Pigment","U","Checks urine for bile pigment (bilirubin), seen in jaundice and liver disease."],
  ["Ketone Bodies","U","Checks for ketones, made when the body burns fat for energy. Important in uncontrolled diabetes, vomiting and starvation."],
  ["24 Hrs Urine Protein","U","Measures the total protein lost in urine over a full day. Used to assess kidney function.","Collect all urine for 24 hours in the container the lab gives you."],
  ["Urobilinogen","U","Checks urine for urobilinogen, which changes in liver disease and some blood disorders."],
  ["Bence Jones Protein","U","Looks for a special protein in urine linked to a bone marrow condition called multiple myeloma."],
  ["Pregnancy Test","U","Detects the pregnancy hormone (hCG) in urine.","First-morning urine gives the most reliable result."],
  ["Stool Routine","S","Examines stool for colour, mucus, blood, parasites and pus cells. Finds infections and digestive problems.","Bring a fresh sample in the container the lab gives you."],
  ["Stool Occult","S","Looks for hidden blood in stool, which can be a sign of bleeding in the digestive tract.","Bring a fresh sample in the container the lab gives you."],
  ["Stool Substances","S","Checks stool for unabsorbed substances such as sugars. Helps explain digestion problems and loose motions.","Bring a fresh sample in the container the lab gives you."],
  ["FBS (Fasting Blood Sugar)","B","Blood sugar after fasting. Used to detect and keep track of diabetes.","Fast for 8 to 10 hours. Plain water is fine."],
  ["PPBS (Post-Prandial Blood Sugar)","B","Blood sugar after a meal. Shows how well your body handles sugar.","Taken 2 hours after you start a meal."],
  ["RBS (Random Blood Sugar)","B","Blood sugar at any time of day. No fasting needed.","No fasting needed."],
  ["GTT (Glucose Tolerance Test)","B","Measures how your body clears sugar after a sugar drink. Used to diagnose diabetes, including diabetes in pregnancy.","Fast overnight (8 to 12 hours). The test takes a couple of hours at the lab."],
  ["Glycosylated Hb (HbA1c)","B","Your average blood sugar over the last 2 to 3 months. The best test to see long-term diabetes control.","No fasting needed."],
  ["Urea","B","A waste product filtered by the kidneys. High levels can mean the kidneys are not working well."],
  ["S. Creatinine","B","A muscle waste filtered by the kidneys. A key test of kidney function."],
  ["Uric Acid","B","High levels can cause gout (joint pain) and kidney stones."],
  ["RFT (Renal Function Test)","B","A group of tests, such as urea and creatinine, that show how well your kidneys are working."],
  ["S. Calcium","B","Calcium in the blood. Important for bones, nerves and muscles. Checks bone, kidney and parathyroid health."],
  ["CPK","B","An enzyme that rises when muscles or the heart are damaged."],
  ["CPK-MB","B","The heart-specific part of CPK. Rises after heart muscle injury such as a heart attack."],
  ["Amylase","B","An enzyme made by the pancreas. High levels can suggest pancreatitis (pain in the upper belly)."],
  ["Sodium","B","A salt that balances body fluids. Abnormal levels can cause weakness, cramps or confusion."],
  ["Potassium","B","A mineral vital for the heart and muscles. Too high or too low can affect heart rhythm."],
  ["Acid Phosphatase","B","An enzyme test sometimes used to check prostate conditions."],
  ["CA 125","B","A marker that can be raised in some ovarian conditions. Doctors use it along with other tests, never alone to diagnose cancer."],
  ["Lipid Profile","L","Measures cholesterol and fats in your blood to check your risk of heart disease.","Fast for 9 to 12 hours. Plain water is fine."],
  ["Total Cholesterol","L","The total amount of cholesterol in your blood. High levels raise the risk of heart disease."],
  ["Triglycerides","L","A type of fat in the blood. High levels raise the risk of heart disease and pancreatitis.","Fast for 9 to 12 hours. Plain water is fine."],
  ["HDL","L","The 'good' cholesterol that helps clear other cholesterol from your arteries. Higher is better."],
  ["LDL & VLDL","L","The 'bad' cholesterol types that build up in arteries and harm the heart. Lower is better."],
  ["Liver Function Test (LFT)","V","A group of tests (bilirubin, proteins and liver enzymes) that show how well your liver is working."],
  ["T. Bilirubin","V","Total bilirubin, a yellow pigment. High levels cause jaundice (yellow eyes and skin)."],
  ["D. Bilirubin","V","Direct bilirubin. Helps tell whether jaundice comes from the liver or the bile ducts."],
  ["T. Protein","V","Total protein in the blood (albumin and globulin). Reflects liver and kidney health and nutrition."],
  ["Albumin (Serum)","V","The main protein made by the liver. Low levels may suggest liver or kidney disease, or poor nutrition."],
  ["Globulin","V","Blood proteins that include antibodies. Changes can point to infection, liver disease or immune conditions."],
  ["A/G Ratio","V","The ratio of albumin to globulin. An unusual ratio can hint at liver, kidney or immune problems."],
  ["SGPT","V","Also called ALT. A liver enzyme that rises when liver cells are damaged."],
  ["SGOT","V","Also called AST. An enzyme from the liver, heart and muscle. Rises with liver or muscle damage."],
  ["Alkaline Phosphatase","V","An enzyme from the liver and bones. High levels may point to bile duct or bone conditions."],
  ["T3, T4, TSH","O","The thyroid profile. Shows whether your thyroid gland is underactive or overactive."],
  ["LH / FSH / Prolactin","O","Hormones that control periods, ovulation and sperm production. Checked in fertility and period problems."],
  ["Testosterone","O","The main male hormone. Also checked in women with excess hair growth or irregular periods."],
  ["TORCH","O","Screens for infections (Toxoplasma, Rubella, CMV, Herpes) that can harm an unborn baby. Often done in pregnancy or when planning one."],
  ["B-HCG","O","Measures the pregnancy hormone in blood. Confirms pregnancy earlier than a urine test."],
  ["Widal","R","A blood test used to help diagnose typhoid fever."],
  ["VDRL","R","A screening test for syphilis."],
  ["RA Factor","R","Helps diagnose rheumatoid arthritis, a cause of painful, swollen joints."],
  ["HIV","R","Screens for HIV infection."],
  ["CRP","R","C-reactive protein. Rises with infection and inflammation."],
  ["ASLO","R","Checks for a past streptococcal (throat) infection, linked to rheumatic fever."],
  ["Dilution (each)","R","Repeats a serology test at different dilutions to measure how strong the antibody level is."],
  ["HBsAg","R","Screens for Hepatitis B infection, a virus that affects the liver."],
  ["Mantoux","R","A skin test for tuberculosis (TB) exposure. A small injection is given on the forearm.","You must come back after 48 to 72 hours to have it read.","Skin test (forearm)"],
  ["Urine (Microbiology)","M","A urine culture. Grows germs from urine to find a urine infection and the antibiotic that works.","Collect a midstream sample in a sterile container from the lab.","Urine"],
  ["Faeces (Microbiology)","M","A stool culture. Finds germs causing loose motions or infection and the antibiotic that works.","Bring a fresh sample in the container the lab gives you.","Stool"],
  ["Pus (Microbiology)","M","A culture of pus from a wound or abscess to find the germ and the antibiotic that works.","","Pus"],
  ["Throat (Microbiology)","M","A culture of a throat swab to find germs causing a sore throat.","","Throat swab"],
  ["Swab (Microbiology)","M","A culture of a swab from a wound or body site to find the infecting germ.","","Swab"],
  ["Sputum (Microbiology)","M","A culture of coughed-up sputum to find germs causing a chest infection.","Rinse your mouth, then cough deeply. Early morning is best.","Sputum"],
  ["Sputum for AFB","M","Looks for tuberculosis (TB) bacteria in sputum.","Early-morning sputum is best. The lab may ask for more than one sample.","Sputum"],
  ["Gram Stain","M","A quick stain that shows whether bacteria are present and what type. Guides treatment.","","Sample as advised by the lab"],
  ["Semen Analysis","M","Checks sperm count, movement and shape. Used in fertility checks.","Abstain for 2 to 7 days before. Follow the lab's collection instructions.","Semen"],
  ["Blood (Microbiology)","M","A blood culture. Grows germs from blood to find serious infections and the antibiotic that works.","Best collected before you start antibiotics.","Blood"],
  ["Histopathology","M","A microscope study of a tissue sample (biopsy) to diagnose conditions, including cancer.","","Tissue sample"]
];
const POPULAR_TEST_IDS = ["cbc","fbs-fasting-blood-sugar","glycosylated-hb-hba1c","lipid-profile","t3-t4-tsh","liver-function-test-lft","rft-renal-function-test","esr","crp","widal"];

// HEALTH CHECKUP packages built from the tests above (no prices).
const PACKAGES = [
  { name:"Basic Health Check", desc:"A starting set of routine checks.", who:"Yearly routine check", tests:["CBC","FBS (Fasting Blood Sugar)","Lipid Profile","Urine Sugar","Urine Albumin","Urine Microscopy"] },
  { name:"Full Body Checkup", desc:"A wider panel covering several body systems.", who:"Complete peace of mind", tests:["CBC","ESR","FBS (Fasting Blood Sugar)","Glycosylated Hb (HbA1c)","Lipid Profile","Liver Function Test (LFT)","RFT (Renal Function Test)","T3, T4, TSH","Urine Sugar","Urine Albumin","Urine Microscopy"], disc:20, badge:"Most Popular" },
  { name:"Diabetes Care", desc:"Sugar-related checks and kidney markers.", who:"For diabetics and at-risk adults", tests:["FBS (Fasting Blood Sugar)","PPBS (Post-Prandial Blood Sugar)","Glycosylated Hb (HbA1c)","Urine Sugar","Urine Albumin","RFT (Renal Function Test)"] },
  { name:"Heart Health", desc:"Cholesterol and related heart markers.", who:"For heart-health tracking", tests:["Lipid Profile","CRP","CPK","CPK-MB","FBS (Fasting Blood Sugar)"] },
  { name:"Thyroid Profile", desc:"Thyroid hormones with a blood count and lipid check.", who:"For thyroid follow-up", tests:["T3, T4, TSH","CBC","Lipid Profile"] },
  { name:"Senior Citizen", desc:"A routine panel for older adults.", who:"Ages 60 and above", tests:["CBC","FBS (Fasting Blood Sugar)","Glycosylated Hb (HbA1c)","Lipid Profile","Liver Function Test (LFT)","RFT (Renal Function Test)","S. Calcium","Urine Sugar","Urine Albumin"] },
  { name:"Women's Wellness", desc:"Common checks for women's health.", who:"For women of all ages", tests:["CBC","ESR","T3, T4, TSH","S. Calcium","Blood Group & Rh","Urine Microscopy"] }
];


const FAQ_GROUPS = [
  { id:"web", label:"Website", items:[
    ["How do I add a test?", "Type a test name (or a need like sugar or thyroid) in the search bar and tap the test you want. It is added to My Tests, the test tube icon at the top. You can add as many tests as you need."],
    ["How do I book?", "Tap the test tube icon (My Tests), choose today or tomorrow, fill in the patient's details and tap Book Home Collection. A popup shows all your details. Your booking stays pending until our lab sends you a confirmation on WhatsApp within 30 minutes."],
    ["Do I need to create an account?", "No. You do not need to sign up or log in."],
    ["Is my personal information safe?", "Your details are used only to book your home collection. They are not saved in your browser, and the form is cleared after you book."],
    ["Can I just walk in without booking?", "Yes. You can walk in during working hours (Monday to Saturday, 7:00 AM to 8:30 PM, and Sunday, 7:00 AM to 2:30 PM). Use Get Directions in the Contact section to find us, behind Sadhu Matt."],
    ["How do I get my reports?", "Your reports are sent to you online, so you do not need to come back to the lab."]
  ]},
  { id:"tests", label:"Tests", items:[
    ["How do I know which test I need?", "Your doctor decides which tests you need. On this site, tap any test name to read in simple words what it checks. Health packages group common tests together."],
    ["Do I need to fast before my test?", "Some tests need fasting, for example fasting blood sugar and lipid profile (usually 8 to 12 hours, plain water is fine). Many tests, such as HbA1c and CBC, do not. Each test's details show the usual preparation. Follow your doctor's advice and confirm with the lab."],
    ["How long do reports take?", "Timing depends on the test. Ask the lab for the expected report time when you book."],
    ["What sample will be taken?", "Most tests use a small blood sample. Others use urine, stool or a swab. The test details show the sample type."],
    ["Can I take my regular medicines before the test?", "Usually yes, but some tests need special care. Ask your doctor, and tell the lab which medicines you take."],
    ["Will the test details here replace my doctor's advice?", "No. The descriptions are general information to help you understand each test. Your doctor will explain what your result means for you."]
  ]},
  { id:"home", label:"Home Collection", items:[
    ["Is home sample collection available at my address?", "Yes, if your address is within 5 km of the lab (Behind Sadhu Matt, Chikkaballapur). The booking form asks you to confirm this. If you live further away, please call the lab."],
    ["How many bookings are taken each day?", "Slots are limited each day. You can book for today until 4 PM. If today is full, book for tomorrow, which is open at any time."],
    ["When will the team reach my home?", "After you tap Book, our lab checks your request and sends you a confirmation on the WhatsApp number you entered within 30 minutes. Until then your booking is pending. Please keep your phone with you."],
    ["How should I prepare at home?", "If your test needs fasting, follow the instructions shown for it. Stay at the address you gave and keep your phone switched on."],
    ["Can I book for another person, such as my parent?", "Yes. Enter the patient's name, age and your WhatsApp number, where the lab will send the confirmation. Use My Tests to add the tests, and tap Add another if the same test is needed for two people."],
    ["Is there a charge for home collection?", "Please confirm the charges with the lab on WhatsApp or by phone before the visit."]
  ]}
];

/* =====================================================================
   DATA BUILD AND VALIDATION
   ===================================================================== */
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TESTS = TEST_ROWS.map(([name, c, desc, prep, sample]) => ({
  id: slug(name), name, cat: CATS[c], catKey: c, desc: desc || "",
  prep: prep || "", sample: sample || SAMPLE_BY_CAT[c]
}));
const TEST_MAP = new Map(TESTS.map((t) => [t.id, t]));
if (TEST_MAP.size !== TESTS.length) console.warn("Duplicate test IDs found.");
PACKAGES.forEach((p) => {
  p.id = "pkg-" + slug(p.name);
  p.testIds = p.tests.map(slug);
  p.testIds.forEach((id) => { if (!TEST_MAP.has(id)) console.warn("Package", p.name, "references unknown test", id); });
});
POPULAR_TEST_IDS.forEach((id) => { if (!TEST_MAP.has(id)) console.warn("Unknown popular test", id); });
const PKG_MAP = new Map(PACKAGES.map((p) => [p.id, p]));
const getItem = (id) => TEST_MAP.get(id) || PKG_MAP.get(id);

/* =====================================================================
   HELPERS
   ===================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Click effects: ripple on buttons, sparks and "+1" on add/claim */
let lastPt = { x: innerWidth / 2, y: innerHeight / 2 };
document.addEventListener("click", (e) => {
  const t = e.target.closest(".btn,.tab,.fab");
  const r = t ? t.getBoundingClientRect() : null;
  lastPt = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : lastPt;
  if (!t || reduceMotion) return;
  const d = Math.max(r.width, r.height), s = h("span", "ripple");
  s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (lastPt.x - r.left - d / 2) + "px;top:" + (lastPt.y - r.top - d / 2) + "px";
  t.append(s);
  setTimeout(() => s.remove(), 650);
}, true);
function burst(n) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const s = h("span", "spark"), a = (i / n) * Math.PI * 2, d = 34 + (i % 3) * 14;
    s.style.cssText = "left:" + lastPt.x + "px;top:" + lastPt.y + "px;--dx:" + Math.cos(a) * d + "px;--dy:" + Math.sin(a) * d + "px";
    document.body.append(s);
    setTimeout(() => s.remove(), 750);
  }
}
function fxAdd() {
  if (reduceMotion) return;
  burst(8);
  const p = h("span", "plus", "+1");
  p.style.cssText = "left:" + (lastPt.x - 18) + "px;top:" + (lastPt.y - 30) + "px";
  document.body.append(p);
  setTimeout(() => p.remove(), 950);
}
function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function btn(label, cls, onClick, aria) {
  const b = h("button", cls, label);
  b.type = "button";
  if (aria) b.setAttribute("aria-label", aria);
  b.addEventListener("click", onClick);
  return b;
}
/* Input safety: everything typed by a visitor is cleaned before it is sent to WhatsApp, the sheet or email.
   (The page itself only uses textContent, never innerHTML, so typed text can never run as code.) */
const BAD_CHARS = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g;
function clean(v, max) {
  return String(v == null ? "" : v).replace(/[\r\n]+/g, ", ").replace(BAD_CHARS, " ").replace(/[<>`*~\\]/g, "").replace(/\s{2,}/g, " ").trim().slice(0, max);
}
function cleanLines(v, max) {
  return String(v == null ? "" : v).replace(/\r/g, "").replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "").replace(/[<>]/g, "").trim().slice(0, max);
}
const NAME_OK = /^[\p{L}\p{M}][\p{L}\p{M} .'\-]{1,59}$/u;
const phoneDigits = PHONE_NUMBER.replace(/[^\d+]/g, "");
const phoneOk = /^\+?\d{8,15}$/.test(phoneDigits);

let toastTimer;
function toast(msg, linkText, href) {
  const t = $("#toast");
  t.textContent = msg;
  if (linkText) { const a = h("a", "", linkText); a.href = href; t.append(a); }
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.remove("show"); setTimeout(() => { if (!t.classList.contains("show")) t.textContent = ""; }, 500); }, linkText ? 6000 : 4000);   // links (may hold booking details) are removed once hidden
}

/* =====================================================================
   STATIC BINDINGS
   ===================================================================== */
$("#year").textContent = new Date().getFullYear();
$$("[data-phone]").forEach((a) => {
  if (phoneOk) { a.href = "tel:+91" + phoneDigits.replace(/^\+?91/, ""); a.textContent = "Call"; }
  else { a.textContent = "Phone to be added"; a.removeAttribute("href"); }
});

/* =====================================================================
   OFFERS MARQUEE AND OFFER CARDS
   ===================================================================== */
const MARQUEE = [
  "Trusted Diagnostic Services",
  "Blood Tests",
  "X-ray Imaging",
  "Urine and Stool Analysis",
  "Serology and Hormones",
  "Microbiology and Histopathology"
];
(function marquee() {
  const track = $("#marquee");
  for (let i = 0; i < 2; i++) {
    const g = h("div"); g.style.display = "flex";
    if (i) g.setAttribute("aria-hidden", "true");
    MARQUEE.forEach((t) => g.append(h("span", "", "✦ " + t)));
    track.append(g);
  }
})();

/* =====================================================================
   ENQUIRE: pre-selects a test or package in the enquiry form
   ===================================================================== */
/* =====================================================================
   MY TESTS (basket): pick one or more tests/packages, then Book Home Collection
   opens WhatsApp with the whole list. WhatsApp is never reached with an empty list.
   Repeats and package overlaps are checked with the patient before adding.
   ===================================================================== */
const CART_KEY = "ssdl_my_tests";
let cart = [];   // [{ id, n }]
const CART_TTL = 6 * 3600 * 1000;   // a forgotten list is wiped after 6 hours
function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || "null");
    if (!raw || Array.isArray(raw) || !raw.t || Date.now() - raw.t > CART_TTL || !Array.isArray(raw.items)) { localStorage.removeItem(CART_KEY); return []; }
    return raw.items
      .filter((x) => x && typeof x.id === "string" && getItem(x.id))
      .filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i)
      .map((x) => ({ id: x.id, n: 1 }));
  } catch (e) { return []; }
}
cart = loadCart();
let offerNote = "", flash = null, undoCart = null;
const cartDlg = $("#cartDialog"), askDlg = $("#askDialog");
const find = (id) => cart.find((x) => x.id === id);
const qtyOf = (id) => (find(id) ? find(id).n : 0);
const cartCount = () => cart.reduce((sum, x) => sum + x.n, 0);
const MAX_CART = 20;
const waList = () => { const l = cartLines(); return l.length > 12 ? l.slice(0, 12).concat("...and " + (l.length - 12) + " more") : l; };
const cartLines = () => cart.map((x, i) => { const it = getItem(x.id); return (i + 1) + ". " + it.name + (it.testIds ? " (checkup, " + it.tests.length + " tests)" : "") + (x.n > 1 ? " x" + x.n : ""); });
const saveCart = () => { try { if (cart.length) localStorage.setItem(CART_KEY, JSON.stringify({ t: Date.now(), items: cart })); else localStorage.removeItem(CART_KEY); } catch (e) {} };

/* ---- Live test tube: fills as tests are added. Blood = red, urine = yellow, both together = mixed orange ---- */
const TUBE_COL = { red: [211, 32, 46], orange: [240, 130, 24], yellow: [247, 203, 42], clear: [143, 211, 198] };
const rgbCss = (c) => "rgb(" + c.map((v) => Math.round(v)).join(",") + ")";
const lerpCol = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function sampleKind(t) { const s = String((t && t.sample) || "").toLowerCase(); return /blood|serum|plasma/.test(s) ? "b" : /urine/.test(s) ? "u" : "o"; }
function kindWeights(id) {
  const it = getItem(id), w = { b: 0, u: 0, o: 0 };
  if (!it) return w;
  const ts = (it.testIds || [it.id]).map((i) => TEST_MAP.get(i)).filter(Boolean);
  ts.forEach((t) => { w[sampleKind(t)] += 1 / ts.length; });
  return w;
}
function liquidColour(w) {
  if (w.b > 0 && w.u > 0) { const r = 0.25 + 0.5 * (w.u / (w.b + w.u)); return r <= 0.5 ? lerpCol(TUBE_COL.red, TUBE_COL.orange, r / 0.5) : lerpCol(TUBE_COL.orange, TUBE_COL.yellow, (r - 0.5) / 0.5); }
  return w.b > 0 ? TUBE_COL.red : w.u > 0 ? TUBE_COL.yellow : TUBE_COL.clear;
}
const itemColour = (id) => liquidColour(kindWeights(id));
const TUBE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" class="tube" viewBox="0 0 48 120" aria-hidden="true" focusable="false">' +
  '<path d="M10 20V92a14 14 0 0 0 28 0V20z" fill="url(#gl-glass)"/>' +
  '<g clip-path="url(#gl-tclip)"><g class="tb-liq" style="transform:translateY(80px)">' +
  '<rect class="tb-base" x="8" y="26" width="32" height="90" fill="rgb(143,211,198)"/>' +
  '<rect class="tb-layer" x="8" y="26" width="32" height="0" opacity="0"/>' +
  '<g class="tb-swirl" opacity="0"><path d="M0 40q7-6 14 0t14 0t14 0t14 0t14 0" fill="none" stroke="#D3202E" stroke-width="4" stroke-linecap="round"/><path d="M0 56q7 6 14 0t14 0t14 0t14 0t14 0" fill="none" stroke="#F7CB2A" stroke-width="4" stroke-linecap="round"/><path d="M0 72q7-6 14 0t14 0t14 0t14 0t14 0" fill="none" stroke="#D3202E" stroke-width="3.5" stroke-linecap="round"/></g>' +
  '<rect x="8" y="26" width="32" height="90" fill="url(#gl-tshade)"/>' +
  '<ellipse class="tb-men" cx="24" cy="26.500" rx="14" ry="2.800" fill="#fff" opacity=".4"/>' +
  '<g class="tb-bubs" opacity="0"><circle cx="18" cy="96" r="2" fill="#fff" opacity=".7"/><circle cx="28" cy="88" r="1.500" fill="#fff" opacity=".7"/><circle cx="22" cy="80" r="1.200" fill="#fff" opacity=".7"/></g>' +
  '</g></g>' +
  '<path d="M10 20V92a14 14 0 0 0 28 0V20" fill="none" stroke="#6E9CB0" stroke-width="1.600" stroke-linecap="round"/>' +
  '<path d="M14 28v58" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M34 34v40" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".45"/>' +
  '<path d="M36 40h-4M36 54h-3M36 68h-4M36 82h-3" stroke="#4F6B77" stroke-width="1.100" stroke-linecap="round" opacity=".7"/>' +
  '<rect x="8" y="17" width="32" height="6" rx="2.500" fill="#B9C6CD" stroke="#6E9CB0" stroke-width=".8"/>' +
  '<path d="M6 12a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="url(#gl-purple)" stroke="#33195F" stroke-width=".9"/>' +
  '<path d="M10 12h28" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/></svg>';
const tubes = [];
let tubeSt = { level: 0, mixed: false, col: TUBE_COL.clear, init: false }, lastAdd = null, holdTube = false;
function buildTubes() {
  $$("[data-tube]").forEach((host) => {
    if (host.firstChild) return;
    const svg = document.importNode(new DOMParser().parseFromString(TUBE_SVG, "image/svg+xml").documentElement, true);
    host.append(svg);
    tubes.push({ svg, liq: $(".tb-liq", svg), base: $(".tb-base", svg), layer: $(".tb-layer", svg), swirl: $(".tb-swirl", svg), men: $(".tb-men", svg), bubs: $(".tb-bubs", svg), tm: 0 });
  });
}
function paintTube(T, level, col, o) {
  clearTimeout(T.tm);
  const still = reduceMotion || o.instant;
  T.liq.style.transition = still ? "none" : "transform .9s cubic-bezier(.22,1,.36,1)";
  T.liq.style.transform = "translateY(" + (1 - level) * 80 + "px)";
  const settle = () => {
    T.base.style.transition = still ? "none" : "fill .9s ease"; T.base.style.fill = rgbCss(col);
    T.layer.style.transition = "none"; T.layer.style.opacity = "0";
  };
  if (o.pour && !still) {
    T.base.style.transition = "none"; T.base.style.fill = rgbCss(o.prevCol);
    T.layer.setAttribute("height", String(Math.max(8, 80 * (level - o.from) + 4)));
    T.layer.style.transition = "none"; T.layer.style.fill = rgbCss(o.addCol); T.layer.style.opacity = "1";
    void T.base.getBoundingClientRect();
    T.tm = setTimeout(() => {   // the new sample has settled on top: now they blend into a new colour
      T.base.style.transition = "fill 1.4s ease"; T.base.style.fill = rgbCss(col);
      T.layer.style.transition = "opacity 1.4s ease, fill 1.4s ease"; T.layer.style.fill = rgbCss(col); T.layer.style.opacity = "0";
      if (T.swirl.animate) {
        T.swirl.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0.95, offset: 0.7 }, { opacity: 0 }], { duration: 1600 });
        T.swirl.firstElementChild.animate([{ transform: "translateX(0)" }, { transform: "translateX(-14px)" }], { duration: 400, iterations: 4 });
        T.swirl.children[1].animate([{ transform: "translateX(-14px)" }, { transform: "translateX(0)" }], { duration: 400, iterations: 4 });
      }
    }, 800);
  } else settle();
  if (!still && o.grew && T.bubs.animate) {
    T.bubs.animate([{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: "translateY(-34px)" }], { duration: 1200, delay: 200 });
    T.men.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(1.9)", offset: 0.35 }, { transform: "scaleY(1)" }], { duration: 700, delay: 350 });
  }
}
function syncTubes() {
  if (holdTube) return;
  const n = cartCount(), w = { b: 0, u: 0, o: 0 };
  cart.forEach((x) => { const k = kindWeights(x.id); w.b += k.b * x.n; w.u += k.u * x.n; w.o += k.o * x.n; });
  const level = n ? Math.min(1, n / 8) : 0, col = liquidColour(w), mixed = w.b > 0 && w.u > 0, prev = tubeSt;
  const pour = prev.init && level > prev.level && mixed && !prev.mixed && prev.level > 0 && !!lastAdd;
  tubes.forEach((T) => paintTube(T, level, col, { instant: !prev.init, pour, prevCol: prev.col, addCol: lastAdd || col, from: prev.level, grew: level > prev.level }));
  tubeSt = { level, mixed, col, init: true }; lastAdd = null;
  const box = $("#ctTubeBox"), note = $("#ctTubeN");
  if (box) {
    box.hidden = !cart.length;
    note.textContent = mixed ? "You will give two samples: blood and urine." : w.b > 0 ? "Blood sample." + (w.o > 0 ? " Other samples are collected separately." : "") : w.u > 0 ? "Urine sample." + (w.o > 0 ? " Other samples are collected separately." : "") : "Sample is collected as described in each test.";
  }
}

/* ---- Home collection form: landmarks (edit this list to match your area) ---- */
/* Landmark (main locality) -> areas shown after it is chosen. Edit freely: add a landmark, or add/remove areas. */
const LANDMARK_AREAS = {
  "Vapasandra": ["Vapasandra", "Manchanabelle Road"],
  "Reshmigudu Market": ["Reshmigudu Market"],
  "Bhagath Singh Nagar": ["Bhagath Singh Nagar", "Darga Mohalla"],
  "Prashanth Nagar": ["Prashanth Nagar", "Brahmakumaris Road"],
  "Police Quarters": ["Police Quarters", "Timmakka Layout", "Prashanth Nagar"],
  "Municipal Layout": ["Municipal Layout", "Dinnehosahalli Road"],
  "Gangamidde": ["Gangamidde", "Nimalakalakunte"],
  "New District Hospital": ["New District Hospital", "TG Bank", "DH Road"],
  "Newton Grammar School": ["Newton Grammar School", "Municipal College", "Sweepers Colony"],
  "Municipal Corporation": ["Municipal Corporation", "Doddamasudi"],
  "Alaragadda": ["Alaragadda", "Walasanna", "Nagarthapete", "Kandwarapete"],
  "A.K. Colony": ["A.K. Colony", "Al-Kalam School"],
  "Bapuji Nagar": ["Bapuji Nagar"],
  "Kandavara": ["Kandavara"],
  "Nandi Road": ["Nandi Road", "Quasar Nagar"],
  "Girls School": ["Girls School", "Basavanagudi"],
  "Fort Area": ["Fort Area"],
  "Sir M. Visvesvaraya Layout": ["Sir M. Visvesvaraya Layout"],
  "Karkane Pete": ["Karkane Pete", "Dharmachatra Road"],
  "Darga Mohalla": ["Darga Mohalla", "KSRTC Road"],
  "Shanti Nagar": ["Shanti Nagar", "H.S. Garden"],
  "Kelaginatotagalu": ["Kelaginatotagalu"],
  "Chamarajapete": ["Chamarajapete", "Nakkalakunte", "Sunnakalu Street"],
  "DVT Pete": ["DVT Pete", "Karkane Pete"],
  "Garakarollu": ["Garakarollu", "DBM Road"],
  "Yelepete": ["Yelepete", "Kurubara Street"],
  "Koracharapete": ["Koracharapete", "Venugopalaswamy Temple"],
  "Ambedkar Nagar": ["Ambedkar Nagar"],
  "Sunnakalu Street": ["Sunnakalu Street", "Indiranagar", "Badavara Sangha Colony", "Vapasandra"],
  "APMC Market": ["APMC Market", "Silk Cocoon Market"],
  "KEB Colony": ["KEB Colony"],
  "CMC Layout": ["CMC Layout"],
  "KHB Layout": ["KHB Layout"],
  "Sai Sumana Layout": ["Sai Sumana Layout"],
  "JP City Layout": ["JP City Layout"],
  "Devappa Layout": ["Devappa Layout"],
  "Kallappa Layout": ["Kallappa Layout"],
  "Nagarjuna Layout": ["Nagarjuna Layout"],
  "KRS Residential Layout": ["KRS Residential Layout"],
  "Hill View Layout": ["Hill View Layout"],
  "Sri Krishna Sai Layout": ["Sri Krishna Sai Layout"],
  "IDSMT Layout": ["IDSMT Layout"],
  "Channakrishnappa Layout": ["Channakrishnappa Layout"],
  "CSI Hospital Road": ["CSI Hospital Road"],
  "SJC Institute of Technology": ["SJC Institute of Technology"],
  "Presidency School": ["Presidency School"],
  "BGS World School": ["BGS World School"],
  "Sri Krishna Rukmini PU College": ["Sri Krishna Rukmini PU College"],
  "Kempegowda Law College": ["Kempegowda Law College"],
  "Jeevan Hospital": ["Jeevan Hospital"],
  "Manasa Hospital": ["Manasa Hospital"],
  "Sri Manjunatha Hospital": ["Sri Manjunatha Hospital"]
};
const LANDMARKS = Object.keys(LANDMARK_AREAS);
/* ---- Google Sheets booking + 50 slots per day ----
   Paste the Web app URL of your Google Apps Script here (see SETUP-GOOGLE-SHEET.md).
   Leave empty to book on WhatsApp only (no slot counting). */
const BOOKING_API_URL = "https://script.google.com/macros/s/AKfycbzBCcbda8VvoERZwH5_77guqydedZz2Px-vXMOtE1542wK2rPS9CiCtYdHH9OHouI2t/exec";   // MUST look like https://script.google.com/macros/s/AKfy.../exec  (NOT a /macros/library/ link)
/* Spam protection (Cloudflare Turnstile, free). Paste your SITE key here to turn it on.
   Leave empty to keep it off. The SECRET key goes in Apps Script, never here (see SETUP-GOOGLE-SHEET.md). */
const BOOKING_API = /^https:\/\/script\.google\.com\//.test(BOOKING_API_URL) ? BOOKING_API_URL : "";   // not set up yet = WhatsApp only, no errors shown
const TURNSTILE_SITE_KEY = "";
let tsWidget = null, tsToken = "", tsLoading = false;
function setupTurnstile() {
  if (!TURNSTILE_SITE_KEY || tsWidget !== null || tsLoading) return;
  const box = $("#tsBox"); if (!box) return;
  const draw = () => { tsWidget = window.turnstile.render(box, { sitekey: TURNSTILE_SITE_KEY, callback: (t) => { tsToken = t; }, "expired-callback": () => { tsToken = ""; }, "error-callback": () => { tsToken = ""; } }); };
  if (window.turnstile) { draw(); return; }
  tsLoading = true;
  const sc = document.createElement("script");
  sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  sc.async = true; sc.onload = () => { tsLoading = false; draw(); }; sc.onerror = () => { tsLoading = false; };
  document.head.appendChild(sc);
}
function resetTurnstile() { tsToken = ""; if (tsWidget !== null && window.turnstile) { try { window.turnstile.reset(tsWidget); } catch (e) {} } }
/* Clears every patient field so nothing is left on screen after booking */
function clearBkForm() {
  const f = $("#bkForm"); if (f) f.reset();   // the doctor box goes back to "Self"
  bk("bkOtherWrap").hidden = true;
  { const ls = $("#lmSearch"); if (ls) ls.value = ""; }
  buildDayOptions();
  syncGender();
  const dw = $("#bkDoctorWrap"); if (dw) { dw.hidden = true; $("#docToggle").hidden = false; $("#docToggle").setAttribute("aria-expanded", "false"); }
  $$("#bkForm .field.ok").forEach((x) => x.classList.remove("ok"));
}
/* Phone or tablet (used for the search box only) */
const IS_MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform));
/* PHONE: exactly 10 digits, starting with 6-9 (Indian mobile). No +91, spaces or letters are accepted.
   Repeated digits like 9999999999 are rejected too. */
function indianPhone(v) {
  const p = String(v == null ? "" : v);
  return /^[6-9]\d{9}$/.test(p) && !/^(\d)\1{9}$/.test(p) ? p : "";
}
/* Turns anything typed or pasted into at most 10 digits. A pasted +91 / 91 / 0 prefix is dropped, not counted. */
function tenDigits(raw) {
  let v = String(raw == null ? "" : raw).replace(/\D/g, "");
  if (v.length === 12 && v.startsWith("91")) v = v.slice(2);
  else if (v.length === 11 && v.startsWith("0")) v = v.slice(1);
  return v.slice(0, 10);
}
const fmtPhone = (p) => "+91 " + p.slice(0, 5) + " " + p.slice(5);
const DETAIL_KEY = "ssdl_patient";
const bk = (id) => $("#" + id);
function readDetails() {
  const lm = bk("bkLandmark").value === "Other" ? clean(bk("bkOther").value.replace(/[^\p{L}\p{M} ]/gu, ""), 25) : (LANDMARKS.includes(bk("bkLandmark").value) ? bk("bkLandmark").value : "");
  return { name: clean(bk("bkName").value, 60).toUpperCase(), age: (() => { const a = parseInt(bk("bkAge").value, 10); return Number.isFinite(a) ? String(a).slice(0, 3) : ""; })(), phone: indianPhone(bk("bkPhone").value),
    doctor: (/^\s*(dr\.?)?\s*$/i.test(bk("bkDoctor").value) ? "" : clean(bk("bkDoctor").value, 60).toUpperCase()) || "SELF", landmark: lm,
    gender: ["Male", "Female", "Other"].includes(bk("bkGender").value) ? bk("bkGender").value : "" };
}
function dayLabel(offset) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
/* Slots: read from the Google Sheet (server counts, max 50 per day) */
let slots = null;
const allFull = () => !!(slots && slots.days.every((x) => x.left <= 0 || x.open === false || (x.offset === 0 && istHour() >= 16)));
function fetchTimeout(url, opt, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  return fetch(url, { ...opt, signal: c.signal }).finally(() => clearTimeout(t));
}
/* Current hour in India, so the 4 PM cutoff is the same for every visitor */
function istHour() { return +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()) % 24; }
/* Friendly message when a day cannot be booked */
function dayMsg(o, closed) {
  return closed
    ? "🕓 Today's booking is closed (after 4 PM).\nPlease book for tomorrow - slots are open now."
    : "😊 Slots for " + (o ? "tomorrow" : "today") + " are full.\nPlease book for " + (o ? "the next day" : "tomorrow") + ".";
}
function buildDayOptions() {
  const sel = bk("bkDay"), keep = sel.value || "0";
  sel.replaceChildren();
  [0, 1].forEach((o) => {
    const info = slots && slots.days.find((x) => x.offset === o), closed = !!info && info.open === false || (o === 0 && istHour() >= 16), full = !!info && info.left <= 0, off = closed || full;
    const op = new Option((o ? "Tomorrow" : "Today") + " (" + dayLabel(o) + ")" + (closed ? " - Closed after 4 PM" : info ? (full ? " - Full, book for tomorrow" : " - Slots available") : ""), String(o));
    op.disabled = off; sel.append(op);
  });
  const opts = Array.from(sel.options), pick = opts.find((x) => !x.disabled && x.value === keep) || opts.find((x) => !x.disabled);
  if (pick) sel.value = pick.value;
  buildDayCards();
  const av = $("#slotAvail");
  if (av) {
    av.hidden = !!pick;   // the Today / Tomorrow cards already show availability
    const t0 = opts[0] && !opts[0].disabled;
    const msg = t0 ? ["Slots available today.", " You can also book for tomorrow."] : (pick ? ["Today's slots are full.", " Please book for tomorrow."] : ["All slots are full right now.", " Please call the lab."]);
    const bold = document.createElement("b"); bold.textContent = msg[0];
    av.replaceChildren(bold, document.createTextNode(msg[1]));
  }
}
function buildDayCards() {
  const sel = bk("bkDay"), box = $("#dayCards"); if (!box) return;
  box.replaceChildren();
  [...sel.options].forEach((op) => {
    const m = /^(\w+) \(([^)]+)\)(?: - (.*))?$/.exec(op.text) || [], on = op.value === sel.value;
    const c = h("button", "daycard"); c.type = "button"; c.disabled = op.disabled;
    c.setAttribute("role", "radio"); c.setAttribute("aria-checked", String(on));
    c.append(h("b", "", m[1] || op.text), h("span", "", (m[2] || "") + (m[3] ? " · " + m[3].replace("Slots available", "Slots open") : "")));
    c.addEventListener("click", () => { sel.value = op.value; sel.dispatchEvent(new Event("change", { bubbles: true })); buildDayCards(); });
    box.append(c);
  });
}
function setSlotStatus(t) { const e = $("#slotStatus"); if (e) { e.textContent = t; e.hidden = !t; e.classList.toggle("info", /^Checking/.test(t)); } }
let slotsBusy = false, slotsAt = 0;
async function refreshSlots(force) {
  if (!BOOKING_API || slotsBusy) return;
  if (!force && slots && Date.now() - slotsAt < 45000) return;   // fresh enough: open instantly
  if (!/^https:\/\/script\.google\.com\/(a\/[^/]+\/)?macros\/s\/[^/]+\/exec$/.test(BOOKING_API)) {
    setSlotStatus("Booking link is wrong. It must be the Web app URL ending with /exec."); return;
  }
  slotsBusy = true; setSlotStatus("Checking slots…");
  let got = null, why = "";
  for (let i = 0; i < 2 && !got; i++) {                       // Google can be slow to wake up: try twice
    try {
      const r = await fetchTimeout(BOOKING_API + (BOOKING_API.indexOf("?") > -1 ? "&" : "?") + "action=slots&t=" + Date.now(), {}, 8000);
      const j = await r.json();
      if (j && j.days) got = j; else why = j && j.error ? String(j.error).slice(0, 80) : "bad reply";
    } catch (e) { why = "no reply"; }
    if (!got && i < 2) await new Promise((res) => setTimeout(res, 800 * (i + 1)));
  }
  slotsBusy = false;
  if (got) { slots = got; slotsAt = Date.now(); buildDayOptions(); renderCart(); setSlotStatus(""); }   // on failure the last known counts stay on screen
  else setSlotStatus("Could not check slots (" + why + "). Tap here to try again.");
}
function newReqId() {
  const a = new Uint32Array(3);
  (window.crypto || window.msCrypto).getRandomValues(a);
  return [...a].map((n) => n.toString(36)).join("");
}
let curRid = null;   // one id per filled form: a second tap after a slow reply cannot create a second row
async function submitBooking(d, confirmSame) {
  if (!BOOKING_API) return { ok: true, offline: true };   // no sheet connected: WhatsApp only, no slot counting
  // The same request id is sent on a retry, so the server can never save the same booking twice
  const body = JSON.stringify({ ...d, day: +bk("bkDay").value, tests: cartLines().join("; "), hp: (bk("bkHp") ? bk("bkHp").value : ""), ts: tsToken, rid: (curRid = curRid || newReqId()), confirmSame: confirmSame ? "1" : "", ft: Date.now() - formOpenedAt });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetchTimeout(BOOKING_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body }, attempt ? 15000 : 20000);
      const j = await r.json();
      if (j && typeof j.ok === "boolean") return j;
    } catch (e) {}
  }
  return { ok: false, network: true };
}
(function initBkForm() {
  /* Age accepts digits only (typing, pasting, or autofill) */
  const ageEl = bk("bkAge");
  ageEl.addEventListener("input", () => { const v = ageEl.value.replace(/\D/g, "").slice(0, 3); if (v !== ageEl.value) ageEl.value = v; });
  ageEl.addEventListener("keydown", (e) => { if (e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault(); });
  buildDayOptions();
  const ss = $("#slotStatus"); if (ss) { ss.addEventListener("click", () => refreshSlots(true)); }
  const sel = bk("bkLandmark");
  sel.append(new Option("Select nearest landmark", ""));
  LANDMARKS.forEach((l) => sel.append(new Option(l, l)));
  sel.append(new Option("Other (type below)", "Other"));
  sel.addEventListener("change", () => { bk("bkOtherWrap").hidden = sel.value !== "Other"; });
  /* Searchable landmark / area box (the select above stays as the stored value) */
  (function landmarkSearch() {
    const inp = $("#lmSearch"), list = $("#lmList"), tog = $("#lmToggle"); if (!inp || !list) return;
    let items = [], active = -1;
    const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
    const close = () => { list.hidden = true; inp.setAttribute("aria-expanded", "false"); active = -1; };
    const choose = (val, typed) => {
      sel.value = val;
      if (val === "Other") { bk("bkOther").value = typed || ""; inp.value = typed || "Other"; }
      else inp.value = val;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      close();
    };
    const mark = (i) => { active = i; $$("li", list).forEach((li, k) => { li.classList.toggle("on", k === i); li.setAttribute("aria-selected", String(k === i)); }); const el = $$("li", list)[i]; if (el) el.scrollIntoView({ block: "nearest" }); };
    function render() {
      const q = norm(inp.value); items = []; list.replaceChildren();
      list.append(h("li", "lm-head", "Areas in Chikkaballapur"));
      const qraw = inp.value.trim();
      const scored = LANDMARKS.map((l, idx) => {
        const areas = LANDMARK_AREAS[l];
        const sc = !qraw ? 0 : [l].concat(areas).map((a) => fuzzyScore(qraw, a)).filter((v) => v >= 0).reduce((m, v) => Math.min(m, v), 99);
        return { l, areas, sc, idx };
      }).filter((x) => x.sc < 99).sort((a, b) => a.sc - b.sc || a.idx - b.idx);
      scored.forEach(({ l, areas }) => {
        const li = h("li", "lm-item"); li.setAttribute("role", "option");
        li.append(h("b", "", l));
        const others = areas.filter((a) => a !== l);
        if (others.length) li.append(h("span", "", "Also: " + others.join(", ")));
        li.addEventListener("mousedown", (e) => { e.preventDefault(); choose(l); });
        items.push(li); list.append(li);
      });
      if (!items.length) list.append(h("li", "lm-empty", "No listed area matches \u201c" + inp.value.trim() + "\u201d."));
      const typed = inp.value.trim();
      const o = h("li", "lm-item lm-other"); o.setAttribute("role", "option");
      o.append(h("b", "", typed ? "My area is not listed: use \u201c" + typed + "\u201d" : "Other (type your area)"));
      o.addEventListener("mousedown", (e) => { e.preventDefault(); if (typed) choose("Other", typed); else { sel.value = "Other"; sel.dispatchEvent(new Event("change", { bubbles: true })); close(); bk("bkOther").focus(); } });
      items.push(o); list.append(o);
      list.hidden = false; inp.setAttribute("aria-expanded", "true"); active = -1;
    }
    const lmClean = (el) => { const v = el.value.replace(/[^\p{L}\p{M} ]/gu, "").replace(/ {2,}/g, " ").slice(0, 25); if (v !== el.value) el.value = v; };   // letters and spaces only, max 25
    inp.addEventListener("input", () => lmClean(inp), true);
    bk("bkOther").addEventListener("input", () => lmClean(bk("bkOther")));
    inp.addEventListener("focus", render);
    inp.addEventListener("input", () => { sel.value = ""; bk("bkOtherWrap").hidden = true; render(); });
    tog.addEventListener("mousedown", (e) => { e.preventDefault(); if (list.hidden) { inp.focus(); render(); } else close(); });
    inp.addEventListener("blur", () => setTimeout(close, 120));
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.hidden) render(); const n = items.length; if (n) mark(e.key === "ArrowDown" ? (active + 1) % n : (active - 1 + n) % n); }
      else if (e.key === "Enter" && !list.hidden) {
        e.stopPropagation(); e.preventDefault();
        if (active >= 0) items[active].dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
        else if (items.length > 1 && norm(inp.value)) items[0].dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
        else close();
      } else if (e.key === "Escape" && !list.hidden) { e.stopPropagation(); close(); }
    });
    inp.addEventListener("input", () => { bk("e-bkLandmark").textContent = ""; inp.removeAttribute("aria-invalid"); });
  })();
  /* Doctor name starts with "Dr. "; empty or just "Dr." is sent as "Self" */
  bk("bkDoctor").addEventListener("focus", (e) => { const t = e.target; setTimeout(() => { const n = t.value.length; try { t.setSelectionRange(n, n); } catch (x) {} }, 0); });
  bk("bkDoctor").addEventListener("blur", (e) => { if (/^\s*(dr\.?)?\s*$/i.test(e.target.value)) e.target.value = "DR. "; });
  /* ALL CAPITALS while typing (patient name and doctor name) */
  const capWords = (el) => {
    const v = el.value, c = v.toUpperCase();
    if (c !== v) { const p = el.selectionStart; el.value = c; try { el.setSelectionRange(p, p); } catch (x) {} }
  };
  ["bkName", "bkDoctor"].forEach((id) => bk(id).addEventListener("input", (e) => capWords(e.target)));
  /* Phone: hide the sticky Book bar while the keyboard is open so it never covers the fields */
  cartDlg.addEventListener("focusin", (e) => { if (e.target.matches("input, select, textarea")) cartDlg.classList.add("kb"); });
  cartDlg.addEventListener("focusout", () => setTimeout(() => { if (!document.activeElement || !document.activeElement.matches("input, select, textarea") || !cartDlg.contains(document.activeElement)) cartDlg.classList.remove("kb"); }, 150));
  /* Enter / Next on the keyboard moves to the next field of the booking form; on the last one it closes the keyboard */
  const chain = () => {
    const out = [];
    ["bkName", "bkAge", "gender", "bkPhone", "bkDoctor", "lmSearch", "bkOther"].forEach((id) => {
      if (id === "gender") { if (!bk("bkGender").value) { const b = $("#genderSeg button"); if (b) out.push(b); } return; }
      const el = bk(id); if (el && !el.closest("[hidden]") && el.offsetParent !== null) out.push(el);
    });
    return out;
  };
  $("#bkForm").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || !e.target.matches("input:not(.hp), select")) return;
    e.preventDefault();
    const list = chain(), i = list.indexOf(e.target);
    let nxt = list[i + 1];
    if (i < 0) nxt = list[0];
    if (nxt) { nxt.focus(); try { nxt.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (x) {} }
    else e.target.blur();
  });
  ["bkName", "bkAge", "bkPhone", "bkDoctor", "bkOther"].forEach((id) => { const el = bk(id); if (el) el.setAttribute("enterkeyhint", "next"); });
  setTimeout(() => refreshSlots(true), 1200);   // warm up the booking server while the visitor browses, so booking later is fast
  try { localStorage.removeItem(DETAIL_KEY); } catch (e) {}   // privacy: patient details are never kept in the browser (also wipes data saved by older versions)
})();
bk("bkPhone").addEventListener("input", (e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 10); if (v !== e.target.value) e.target.value = v; });   // digits only, max 10
bk("bkPhone").addEventListener("paste", (e) => {   // "+91 98765 43210" pasted becomes 9876543210
  const t = (e.clipboardData || window.clipboardData); if (!t) return;
  e.preventDefault();
  e.target.value = tenDigits(t.getData("text"));
  e.target.dispatchEvent(new Event("input", { bubbles: true }));
});
["bkName", "bkAge", "bkGender", "bkPhone", "bkLandmark", "bkOther"].forEach((id) => {
  const clear = () => { bk("e-" + id).textContent = ""; bk(id).removeAttribute("aria-invalid"); };
  bk(id).addEventListener("input", clear); bk(id).addEventListener("change", clear);
});
/* ---- Phone-friendly form helpers: gender buttons, optional doctor, instant field checks, quick test picks ---- */
function syncGender() { $$("#genderSeg button").forEach((b) => { const on = b.dataset.v === bk("bkGender").value; b.setAttribute("aria-checked", String(on)); b.classList.toggle("on", on); }); }
(function initPhoneForm() {
  ["Male", "Female", "Other"].forEach((v) => {
    const b = h("button", "", v); b.type = "button"; b.dataset.v = v; b.setAttribute("role", "radio");
    b.addEventListener("click", () => { bk("bkGender").value = v; bk("bkGender").dispatchEvent(new Event("change", { bubbles: true })); syncGender(); });
    $("#genderSeg").append(b);
  });
  cartDlg.addEventListener("focusin", () => requestAnimationFrame(() => { cartDlg.scrollTop = 0; }));   // keeps the sheet header from sliding off when the keyboard opens
  syncGender();
  $("#docToggle").addEventListener("click", (e) => { e.currentTarget.hidden = true; e.currentTarget.setAttribute("aria-expanded", "true"); $("#bkDoctorWrap").hidden = false; bk("bkDoctor").focus(); });
  const liveCheck = (id) => {
    const v = bk(id).value.trim(); if (!v) return; let m = "";
    if (id === "bkName") { if (v.length < 2 || !NAME_OK.test(v)) m = "Use letters only in the name."; }
    else if (id === "bkAge") { const a = Number(v); if (!/^\d{1,3}$/.test(v)) m = "Age must be numbers only."; else if (a < 7 || a > 90) m = "We can book online only for ages 7 to 90. Please call the lab on 8217654091 to book."; }
    else if (!/^\d{10}$/.test(v)) m = "Phone number must be exactly 10 digits.";
    else if (!indianPhone(v)) m = "Enter a valid mobile number (starts with 6, 7, 8 or 9).";
    bk("e-" + id).textContent = m; bk(id).setAttribute("aria-invalid", m ? "true" : "false");
    bk(id).closest(".field").classList.toggle("ok", !m);
  };
  ["bkName", "bkAge", "bkPhone"].forEach((id) => {
    bk(id).addEventListener("blur", () => liveCheck(id));
    bk(id).addEventListener("input", () => bk(id).closest(".field").classList.remove("ok"));
  });
  bk("bkPhone").addEventListener("input", () => { if (bk("bkPhone").value.length === 10) liveCheck("bkPhone"); });
  /* empty My Tests: one-tap popular tests, so "Book" never lands on a blank screen */
  const q = $("#ctQuick");
  ["cbc", "fbs-fasting-blood-sugar", "glycosylated-hb-hba1c", "lipid-profile", "t3-t4-tsh", "liver-function-test-lft"].forEach((id) => {
    const t = getItem(id); if (!t) return;
    const b = btn("＋ " + t.name.replace(/\s*\(.*\)/, ""), "qk", () => onAddTap(id, b), "Add " + t.name); q.append(b);
  });
})();
function validateBk() {
  const d = readDetails(), errs = {};
  if (d.name.length < 2) errs.bkName = "Please enter the patient's name.";
  else if (!NAME_OK.test(d.name)) errs.bkName = "Use letters only in the name.";
  const rawAge = bk("bkAge").value.trim(), age = Number(rawAge);
  if (!rawAge) errs.bkAge = "Please enter the age in numbers.";
  else if (!/^\d{1,3}$/.test(rawAge)) errs.bkAge = "Age must be numbers only.";
  else if (age < 7 || age > 90) errs.bkAge = "We can book online only for ages 7 to 90. Please call the lab on 8217654091 to book.";
  const rawPhone = bk("bkPhone").value;
  if (!/^\d{10}$/.test(rawPhone)) errs.bkPhone = "Phone number must be exactly 10 digits.";
  else if (!d.phone) errs.bkPhone = "Enter a valid mobile number (starts with 6, 7, 8 or 9).";
  if (!bk("bkLandmark").value) errs.bkLandmark = "Please choose a landmark.";
  else if (!d.landmark) errs.bkOther = "Please type your landmark.";
  if (!d.gender) errs.bkGender = "Please select gender.";
  ["bkName", "bkAge", "bkGender", "bkPhone", "bkLandmark", "bkOther"].forEach((id) => {
    bk("e-" + id).textContent = errs[id] || "";
    bk(id).setAttribute("aria-invalid", errs[id] ? "true" : "false");
  });
  const first = Object.keys(errs)[0];
  if (first) { const el = first === "bkGender" ? ($("#genderSeg button") || bk(first)) : first === "bkLandmark" ? $("#lmSearch") : bk(first); el.focus({ preventScroll: true }); const sc = $("#cartDialog .ct-body"), er = bk("e-" + first); if (sc && er) sc.scrollTo({ top: sc.scrollTop + er.getBoundingClientRect().top - sc.getBoundingClientRect().top - 140, behavior: reduceMotion ? "auto" : "smooth" }); return null; }
  return d;
}

/* Cross-check: does this item share tests with something already in the list? */
const testsOf = (it) => it.testIds || [it.id];
function overlapText(id) {
  const it = getItem(id), out = [];
  cart.forEach((x) => {
    if (x.id === id) return;
    const ot = getItem(x.id), shared = testsOf(it).filter((t) => testsOf(ot).includes(t));
    if (!shared.length) return;
    const names = shared.map((t) => TEST_MAP.get(t).name), list = names.slice(0, 3).join(", ") + (names.length > 3 ? " +" + (names.length - 3) + " more" : "");
    if (!it.testIds) out.push(it.name + " is already part of " + ot.name + ".");
    else if (!ot.testIds) out.push(ot.name + " is already in your list and is part of " + it.name + ".");
    else out.push(it.name + " and " + ot.name + " both include " + list + ".");
  });
  return out.join(" ");
}

/* Small question dialog */
function ask(title, msg, actions) {
  $("#askT").textContent = title; $("#askM").textContent = msg;
  const box = $("#askBtns"); box.replaceChildren();
  actions.forEach((a) => box.append(btn(a.label, a.cls, () => { askDlg.close(); if (a.fn) a.fn(); })));
  askDlg.showModal();
}
askDlg.addEventListener("click", (e) => { if (e.target === askDlg) askDlg.close(); });

/* Animations */
const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };   // tiny touch feedback on phones that support it
function bump(t) {
  buzz(12);
  if (reduceMotion) return;
  [...$$(".cart-n"), t].filter(Boolean).forEach((e) => { e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); setTimeout(() => e.classList.remove("bump"), 520); });
}
function holdTubeFor() {   // the tube starts filling when the flying drop lands
  holdTube = true;
  setTimeout(() => { holdTube = false; syncTubes(); }, reduceMotion ? 0 : 620);
}
function fly(src, col) {
  if (reduceMotion) return;
  const target = [".tabbar .tb-book i", "#cartBtn", "#waFab"].map((q) => $(q)).find((e) => e && e.getBoundingClientRect().width > 0);
  if (!target) return;
  const r = src && src.getBoundingClientRect().width ? src.getBoundingClientRect() : { left: lastPt.x, top: lastPt.y, width: 0, height: 0 };
  const t = target.getBoundingClientRect();
  const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, dx = t.left + t.width / 2 - x0, dy = t.top + t.height / 2 - y0;
  const dot = h("span", "fly", "+");
  if (col) dot.style.background = rgbCss(col);
  dot.style.left = x0 - 16 + "px"; dot.style.top = y0 - 16 + "px";
  document.body.append(dot);
  dot.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: "translate(" + dx * 0.5 + "px," + (dy * 0.5 - 70) + "px) scale(1.2)", opacity: 1, offset: 0.5 },
    { transform: "translate(" + dx + "px," + dy + "px) scale(.35)", opacity: 0.5 }
  ], { duration: 700, easing: "cubic-bezier(.5,0,.25,1)" }).onfinish = () => { dot.remove(); bump(target); };
}

/* Add / change / remove */
function syncBtn(b) {
  const n = qtyOf(b.dataset.add), on = n > 0, it = getItem(b.dataset.add), was = b.dataset.on;
  b.dataset.on = on ? "1" : "0";
  b.textContent = on ? "✓ Added" + (n > 1 ? " ×" + n : "") : (b.classList.contains("rb") ? "Add" : "Add to My Tests");
  b.classList.toggle("added", on);
  b.setAttribute("aria-pressed", String(on));
  if (it) b.setAttribute("aria-label", it.name + (on ? " is in My Tests. Tap to remove." : ": add to My Tests"));
  if (was !== undefined && was !== b.dataset.on && !reduceMotion) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
}
function addBtn(id, cls) { const b = btn("", cls, () => onAddTap(id, b)); b.dataset.add = id; syncBtn(b); return b; }
function onAddTap(id, src) {
  const it = getItem(id); if (!it) return;
  if (find(id)) { removeItem(id); return; }   // tapping a selected test again removes it
  const ov = overlapText(id);
  if (ov) {
    ask("Please check your list", ov + " Do you still want to add it?", [
      { label: "Yes, add it", cls: "btn btn-p", fn: () => addItem(id, src) },
      { label: "No, don't add", cls: "btn btn-o" }
    ]);
    return;
  }
  addItem(id, src);
}
function addItem(id, src) {
  if (cart.length >= MAX_CART) { toast("You can add up to " + MAX_CART + " tests in one booking. For more, please call the lab."); return; }
  cart.push({ id, n: 1 }); flash = { id, type: "add" };
  lastAdd = itemColour(id); holdTubeFor();
  saveCart(); renderCart(); fxAdd(); fly(src, lastAdd);
  document.dispatchEvent(new Event("ssdl:added"));
  if (!isPhone()) toast(getItem(id).name + " added to My Tests.", "View", "#cart");   // no popup on phones
}
function changeQty(id, d, src) {
  const x = find(id); if (!x) return;
  if (x.n + d < 1) { removeItem(id); return; }
  if (x.n + d > 1) { toast("Each test can be added only once."); return; }
  x.n += d; flash = { id, type: "qty" };
  if (d > 0) { lastAdd = itemColour(id); holdTubeFor(); }
  saveCart(); renderCart();
  if (d > 0) { fxAdd(); fly(src, lastAdd); } else bump();
  if (d > 0 && !src) bump();
}
function removeItem(id) {
  const li = cartDlg.open && $('#ctList [data-id="' + id + '"]');
  const done = () => {
    const it = getItem(id);
    cart = cart.filter((x) => x.id !== id); saveCart(); renderCart(); bump();
    if (!cartDlg.open) toast(it.name + " removed from My Tests.");
  };
  if (li && !reduceMotion && li.animate) {
    li.style.overflow = "hidden";
    li.animate([
      { opacity: 1, transform: "none", height: li.offsetHeight + "px" },
      { opacity: 0, transform: "translateX(44px) scale(.95)", height: "0px", paddingTop: "0px", paddingBottom: "0px", borderWidth: "0px" }
    ], { duration: 320, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = done;
  } else done();
}

function renderCart() {
  const n = cartCount();
  $$(".cart-n").forEach((e) => { e.textContent = n; e.hidden = !n; });
  syncTubes();
  $$("[data-add]").forEach(syncBtn);
  const list = $("#ctList");
  list.replaceChildren();
  cart.forEach((x) => {
    const it = getItem(x.id), li = h("li", "ct-item"), info = h("div", "ct-info");
    li.dataset.id = x.id;
    if (flash && flash.id === x.id) li.classList.add(flash.type === "add" ? "ct-add" : "ct-pulse");
    info.append(h("b", "", it.name), h("span", "", it.testIds ? "Checkup offer · " + it.tests.length + " tests" : it.cat));
    const warn = overlapText(x.id);
    if (warn) info.append(h("p", "ct-warn", "⚠ " + warn));
    const qty = h("div", "ct-qty");
    qty.append(btn("−", "", () => changeQty(x.id, -1), "Decrease quantity of " + it.name), h("span", "", String(x.n)), btn("+", "", () => changeQty(x.id, 1), "Increase quantity of " + it.name));
    const row = h("div", "ct-row2");
    li.append(info, btn("×", "ct-rm", () => removeItem(x.id), "Remove " + it.name));
    list.append(li);
  });
  const of = $("#ctOffer");
  of.hidden = !offerNote; of.textContent = offerNote ? "🏷 " + offerNote : "";
  $("#ctEmpty").hidden = cart.length > 0;
  $("#ctMore").hidden = !cart.length; $("#ctAddNote").hidden = !cart.length; $("#ctNext").hidden = !cart.length;
  { const f = cart[0] && getItem(cart[0].id);
    $("#ctSumN").textContent = !f ? "0 tests selected" : (cart.length === 1 ? f.name + (cart[0].n > 1 ? " ×" + cart[0].n : "") : f.name + " + " + (n - 1) + " more");
    pkSync();
    const wa = $("#ctWa"); if (wa) wa.href = "https://wa.me/918217654091" + (n ? "?text=" + encodeURIComponent("Hello, I would like to book home collection for:\n" + waList().join("\n")) : ""); }
  $("#ctTab2").classList.toggle("off", !cart.length);
  if (!cart.length && !$("#ctStep2").hidden) setStep(1);
  const go = $("#ctGo"), hint = $("#ctHint");
  if (cart.length && allFull()) {
    go.setAttribute("aria-disabled", "true"); hint.hidden = false;
    hint.textContent = "😊 Slots are full right now. Please try the next day or call the lab.";
  } else if (cart.length) { go.href = "#"; go.removeAttribute("aria-disabled"); hint.hidden = true; }
  else {
    go.removeAttribute("href"); go.setAttribute("aria-disabled", "true"); hint.hidden = false;
    hint.textContent = "Select at least one test or package to continue.";
  }
  flash = null;
}
function setStep(n) {
  if (n === 2 && !cart.length) n = 1;
  $("#ctStep1").hidden = n !== 1; $("#ctStep2").hidden = n !== 2;
  [1, 2].forEach((i) => { const t = $("#ctTab" + i); t.classList.toggle("on", i === n); t.setAttribute("aria-selected", String(i === n)); });
  const body = $("#cartDialog .ct-body"); if (body) body.scrollTop = 0;
}
$$("#ctTabs [data-step]").forEach((t) => t.addEventListener("click", () => {
  if (t.dataset.step === "2" && !cart.length) { toast("Add at least one test first."); return; }
  setStep(+t.dataset.step);
}));
$("#ctNext").addEventListener("click", () => setStep(2));
let formOpenedAt = Date.now();   // sent with a booking so the server can tell a person from a script
function openCart(step) { if (!cart.length && isPhone()) { openPicker(); return; } formOpenedAt = Date.now(); setStep(step || (cart.length ? 2 : 1)); renderCart(); setMenu(false); if (!cartDlg.open) cartDlg.showModal(); refreshSlots(); setupTurnstile(); }
$("#ctClose").addEventListener("click", () => cartDlg.close());
function clearCartNow() {
  const prev = cart.map((x) => ({ ...x })), prevNote = offerNote;
  cart = []; offerNote = "";
  saveCart(); renderCart(); bump();
  cartDlg.close();
  if (prev.length) {
    toast("My Tests cleared.", "Undo", "#undo");
    undoCart = () => { cart = prev; offerNote = prevNote; saveCart(); renderCart(); toast("My Tests restored."); };
  }
}
$("#ctCancel").addEventListener("click", () => {
  if (cart.length < 2) { clearCartNow(); return; }
  ask("Clear all tests?", "This removes all " + cart.length + " tests from My Tests.", [
    { label: "Yes, clear", cls: "btn btn-p", fn: clearCartNow },
    { label: "No, keep them", cls: "btn btn-o" }
  ]);
});
cartDlg.addEventListener("click", (e) => { if (e.target === cartDlg) cartDlg.close(); });
/* After Book: the request is saved as PENDING and the popup lists every detail. The lab confirms on the patient's
   WhatsApp number within 30 minutes. No booking ID is shown anywhere. */
const doneDlg = $("#doneDialog");
function showDone(res, info) {
  const det = $("#doneDet"); det.replaceChildren();
  [["Collection day", info.when], ["Patient", info.name + ", " + info.age + " yrs, " + info.gender], ["WhatsApp number", fmtPhone(info.phone)],
   ["Doctor", info.doctor], ["Landmark", info.landmark]].forEach(([k, v]) => { const d = h("div"); d.append(h("dt", "", k), h("dd", "", v)); det.append(d); });
  const tests = h("div", "done-tests"), ul = h("ul");
  info.tests.forEach((t) => ul.append(h("li", "", t)));
  tests.append(h("dt", "", "Tests (" + info.tests.length + ")"), ul); det.append(tests);
  $("#doneNumV").textContent = fmtPhone(info.phone);
  const first = String(info.name || "").trim().split(/\s+/)[0];
  $("#doneT").textContent = first ? "Thank you, " + first + "! Your booking request is received" : "Thank you! Your booking request is received";
  doneDlg.classList.remove("play"); void doneDlg.offsetWidth;
  doneDlg.showModal();
  doneDlg.classList.add("play");
  burstConfetti();
}
/* Small celebration: coloured pieces fall from the top of the success popup */
function burstConfetti() {
  const box = $("#confetti"); if (!box) return;
  box.replaceChildren();
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cols = ["#1F9D74", "#E8C547", "#0E3A31", "#2FC592", "#F3DC85"];
  for (let i = 0; i < 26; i++) {
    const c = document.createElement("i");
    c.style.left = (4 + Math.random() * 92) + "%";
    c.style.background = cols[i % cols.length];
    c.style.setProperty("--dx", (Math.random() * 90 - 45) + "px");
    c.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
    c.style.animationDelay = (Math.random() * 0.35) + "s";
    c.style.animationDuration = (1.4 + Math.random() * 1.1) + "s";
    if (i % 3 === 0) c.style.borderRadius = "50%";
    box.append(c);
  }
  setTimeout(() => box.replaceChildren(), 3200);
}
/* Booking-in-progress animation: a sample tube fills while the request is sent */
const bkProg = { el: null, timers: [] };
function showBookingProgress() {
  const el = bkProg.el = $("#bkProg");
  el.hidden = false; el.classList.remove("done"); void el.offsetWidth; el.classList.add("on");
  $$("#bkProg .bkp-steps li").forEach((li) => li.classList.remove("on", "ok"));
  $("#bkProg .bkp-steps li").classList.add("on");
  $("#bkProg .bkp-bar i").style.width = "8%";
  $("#bkpNote").textContent = "Please wait a moment. Do not close this page.";
  const lis = $$("#bkProg .bkp-steps li"), bar = $("#bkProg .bkp-bar i"), liq = $("#bkProg .bkp-liq");
  liq.style.transform = "translateY(112px)";
  const go = (i, pct, level) => { lis.forEach((li, k) => { li.classList.toggle("ok", k < i); li.classList.toggle("on", k === i); }); bar.style.width = pct + "%"; liq.style.transform = "translateY(" + level + "px)"; };
  bkProg.timers = [
    setTimeout(() => go(0, 22, 84), 60),
    setTimeout(() => go(1, 55, 56), 1100),
    setTimeout(() => go(2, 82, 30), 2200),
    setTimeout(() => { $("#bkpNote").textContent = "Almost there. The network is a little slow, please keep this page open."; }, 9000)
  ];
}
function finishBookingProgress(ok) {
  bkProg.timers.forEach(clearTimeout); bkProg.timers = [];
  const el = bkProg.el; if (!el) return Promise.resolve();
  if (!ok) { el.classList.remove("on"); el.hidden = true; return Promise.resolve(); }
  $$("#bkProg .bkp-steps li").forEach((li) => { li.classList.remove("on"); li.classList.add("ok"); });
  $("#bkProg .bkp-bar i").style.width = "100%";
  $("#bkProg .bkp-liq").style.transform = "translateY(8px)";
  $("#bkpT").textContent = "Request sent!";
  el.classList.add("done");
  return new Promise((r) => setTimeout(() => { el.classList.remove("on", "done"); el.hidden = true; $("#bkpT").textContent = "Booking your home collection"; r(); }, 800));
}
/* Wipes every trace of the booking: list, form, undo copy */
function wipeBooking() {
  cart = []; offerNote = ""; undoCart = null;
  try { localStorage.removeItem(CART_KEY); localStorage.removeItem(DETAIL_KEY); } catch (e) {}
  clearBkForm();
  renderCart();
}
function closeDone() { doneDlg.close(); $("#doneDet").replaceChildren(); }   // patient details do not stay on the page
$("#doneClose").addEventListener("click", closeDone);
$("#donePrint").addEventListener("click", () => window.print());
doneDlg.addEventListener("cancel", (e) => { e.preventDefault(); closeDone(); });
const COOL_KEY = "ssdl_lastbook";
let lastBookAt = (() => { try { return +sessionStorage.getItem(COOL_KEY) || 0; } catch (e) { return 0; } })();
$("#ctGo").addEventListener("click", async (e) => {
  e.preventDefault();
  const go = e.currentTarget;
  if (go.getAttribute("aria-disabled") === "true" || go.dataset.busy) return;
  const d = validateBk();
  if (!d) return;
  if (Date.now() - lastBookAt < 60000) { const h2 = $("#ctHint"); h2.hidden = false; h2.textContent = "Your booking was just sent. Please wait a minute before booking again, or call the lab on 8217654091."; return; }   // stops repeat or automated submits
  if (TURNSTILE_SITE_KEY && !tsToken) { const h = $("#ctHint"); h.hidden = false; h.textContent = "Please wait for the security check to finish, then tap Book again."; setupTurnstile(); return; }
  go.dataset.busy = "1"; go.setAttribute("aria-disabled", "true"); go.classList.add("loading");
  const label = go.textContent; go.textContent = "Booking…";
  const hint0 = $("#ctHint"); hint0.textContent = "";
  showBookingProgress();
  const minShow = new Promise((r) => setTimeout(r, 2400));   // the animation always plays long enough to be seen
  const again = !!go.dataset.again; delete go.dataset.again;
  let res = await submitBooking(d, again);
  await minShow;
  if (res && res.samePhone) {
    delete go.dataset.busy; go.textContent = label; go.removeAttribute("aria-disabled"); go.classList.remove("loading");
    resetTurnstile(); await finishBookingProgress(false);
    ask("Another booking on this number?", "This WhatsApp number already has a booking for " + (+bk("bkDay").value ? "tomorrow" : "today") + ". Book one more patient on the same number?", [
      { label: "Yes, book another", cls: "btn btn-p", fn: () => { curRid = null; go.dataset.again = "1"; go.click(); } },
      { label: "No", cls: "btn btn-o" }
    ]);
    return;
  }
  delete go.dataset.busy; go.textContent = label; go.removeAttribute("aria-disabled"); go.classList.remove("loading");
  resetTurnstile();
  /* Only "closed" and "full" stop a booking. Any other server problem (busy, slow, error): do NOT lose the patient,
     still open WhatsApp so the lab receives the request. */
  if (res && res.ok === false && !res.closed && !res.full) res = { ok: false, error: res.error, network: res.network };
  if (res && res.ok && res.offline) res = { ok: false, error: "booking system not connected" };   // without the saved request the lab would never know
  if (!res || res.ok === false) {
    const hint = $("#ctHint"); hint.hidden = false;
    hint.textContent = res && res.closed ? dayMsg(0, true) : res && res.full ? dayMsg(+bk("bkDay").value, false) : (res && res.network ? "We could not reach the booking system. Please check your internet and try again, or call the lab on 8217654091." : "We could not complete your booking just now. Please try again, or call the lab on 8217654091.");
    if (!(res && (res.closed || res.full))) {   // server problem: never lose the patient, offer the same request on WhatsApp
      const o2 = +bk("bkDay").value, msg = ["Hello, I would like to book home collection.", "Day: " + (o2 ? "Tomorrow" : "Today") + ", " + dayLabel(o2), "Patient: " + d.name + ", " + d.age + " yrs, " + d.gender, "Phone: " + d.phone, "Doctor: " + d.doctor, "Landmark: " + d.landmark, "Tests: " + waList().join("; ")].join("\n");
      const a = h("a", "btn btn-p wa-fallback", "Send this booking on WhatsApp"); a.href = "https://wa.me/918217654091?text=" + encodeURIComponent(msg); a.target = "_blank"; a.rel = "noopener noreferrer";
      hint.append(document.createElement("br"), a);
    }
    buzz([40, 60, 40]);
    await finishBookingProgress(false);
    refreshSlots();
    return;
  }
  lastBookAt = Date.now(); try { sessionStorage.setItem(COOL_KEY, String(lastBookAt)); } catch (e) {}
  curRid = null;
  await finishBookingProgress(true);
  const o = +bk("bkDay").value, when = (o ? "Tomorrow" : "Today") + ", " + dayLabel(o);
  const info = { when, name: d.name, age: d.age, gender: d.gender, phone: d.phone, doctor: d.doctor, landmark: d.landmark, tests: cartLines() };
  cartDlg.close();
  wipeBooking(); bump();
  slotsAt = 0; refreshSlots(true);   // the slot count has changed
  buzz([30, 40, 30]);
  showDone(res, info);
});
["#ctBrowse", "#ctMore"].forEach((q) => $(q).addEventListener("click", () => { cartDlg.close(); openCatalogue(); }));
$("#cartBtn").addEventListener("click", () => openCart(1));
$("#toast").addEventListener("click", (e) => {
  if (e.target.closest('a[href="#cart"]')) { e.preventDefault(); openCart(); }
  if (e.target.closest('a[href="#undo"]')) { e.preventDefault(); if (undoCart) undoCart(); undoCart = null; }
});
$$('[data-action="book"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openCart(a.classList.contains("tb-book") ? 1 : 0); }));
buildTubes();
renderCart();

/* =====================================================================
   CARDS: POPULAR TESTS, CATALOGUE, PACKAGES
   ===================================================================== */
let detailId = null;
function openDetail(id) {
  const t = TEST_MAP.get(id);
  detailId = id;
  $("#dTitle").textContent = t.name;
  const f = $("#dFacts");
  f.replaceChildren();
  [["What it checks", t.desc], ["Sample", t.sample], ["Preparation", t.prep || "No special preparation is usually needed. Confirm with the lab."], ["Category", t.cat]].forEach(([k, v]) => {
    const d = h("div"); d.append(h("dt", "", k), h("dd", "", v)); f.append(d);
  });
  const da = $("#dAdd"); da.dataset.add = id; syncBtn(da);
  $("#detail").showModal();
}
$("#dAdd").addEventListener("click", () => { $("#detail").close(); onAddTap(detailId); });
$("#dClose").addEventListener("click", () => $("#detail").close());
$("#detail").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

/* Popular cards: category colour + lab icon, sample / fasting chips, full-width Add button */
const CAT_STYLE = {   // [main colour, dark colour, soft tint, icon]
  H: ["#E8695A", "#B3261E", "#FDECE8", "tubes"], U: ["#E8C547", "#8A6A00", "#FFF6D6", "cup"],
  S: ["#A1887F", "#6D4C41", "#F3ECE8", "cup"], B: ["#1F9D74", "#0F7A5C", "#E3F3EA", "pipette"],
  L: ["#F59E0B", "#B45309", "#FEF3E0", "tubes"], V: ["#8BAA3E", "#4C6B14", "#EEF4DC", "centrifuge"],
  O: ["#8B5CF6", "#6D28D9", "#F0EAFE", "microscope"], R: ["#3B82F6", "#1D4ED8", "#E6EFFE", "microscope"],
  M: ["#14B8A6", "#0F766E", "#DDF5F1", "microscope"]
};
function labIcon(name) {
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), use = document.createElementNS(NS, "use");
  svg.setAttribute("viewBox", "0 0 120 120"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
  use.setAttribute("href", "#i-" + name); svg.append(use);
  return svg;
}
POPULAR_TEST_IDS.forEach((id, i) => {
  const t = TEST_MAP.get(id);
  if (!t) return;
  const base = CAT_STYLE[t.catKey] || CAT_STYLE.B;
  const st = ["#1F9D74", "#0F7A5C", "#E3F3EA", base[3]];   // same green on every popular card
  const c = h("article", "card pop-card reveal");
  c.style.setProperty("--i", i % 5);
  c.style.setProperty("--c1", st[0]); c.style.setProperty("--c2", st[1]); c.style.setProperty("--tint", st[2]);
  const top = h("div", "pop-top"), ico = h("span", "pop-ico");
  ico.append(labIcon(st[3]));
  top.append(ico, h("span", "pop-flag", "★ Popular"));
  const chips = h("ul", "pop-chips");
  chips.append(h("li", "", t.sample === "Blood" ? "Blood sample" : t.sample));
  if (/no fasting/i.test(t.prep)) chips.append(h("li", "", "No fasting"));
  else if (/fast/i.test(t.prep)) chips.append(h("li", "fast", "Fasting needed"));
  const hh = h("h3"); hh.append(btn(t.name, "link-btn title-link", () => openDetail(id), "View details for " + t.name));
  const actions = h("div", "card-btns"); actions.append(addBtn(id, "btn btn-p"));
  const body = h("div", "pop-body");
  body.append(h("p", "pop-cat", t.cat), hh, h("p", "card-desc", t.desc), chips, actions);
  c.append(top, body);
  $("#popularGrid").append(c);
});

PACKAGES.forEach((p, i) => {
  if (!$("#pkgGrid")) return;
  const c = h("article", "card reveal offer-pack" + (p.badge ? " feature" : ""));
  c.style.setProperty("--i", i % 4);
  if (p.badge) c.append(h("span", "badge", p.badge));
  const top = h("div", "op-top");
  top.append(h("span", "op-who", p.who || ""));
  const det = h("details");
  det.append(h("summary", "", "See all " + p.tests.length + " tests"));
  const ul = h("ul");
  p.tests.forEach((n) => ul.append(h("li", "", n)));
  det.append(ul);
  c.append(top, h("h3", "", p.name), h("p", "", p.desc),
    det,
    (() => { const a = h("div", "card-btns"); a.append(addBtn(p.id, "btn btn-p")); return a; })());
  $("#pkgGrid").append(c);
});

/* Forgiving search: ignores dots, spaces, dashes and capitals, and accepts part of a word or a small typo.
   "ak colo" finds "A.K. Colony"; "hba1c" finds "HbA1c"; "thyrid" finds "Thyroid". Lower score = better match. */
function fzCompact(x) { return String(x || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
function fzDist(a, b) {
  const m = a.length, n = b.length; let prev = []; for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
function fuzzyScore(query, target) {
  const qc = fzCompact(query), tc = fzCompact(target);
  if (!qc) return 0;
  if (!tc) return -1;
  if (tc.startsWith(qc)) return 0;
  if (tc.includes(qc)) return 1;
  const toks = String(query).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (toks.length > 1 && toks.every((w) => tc.includes(w))) return 2;
  if (qc.length >= 3) { let i = 0; for (let k = 0; k < tc.length && i < qc.length; k++) if (tc[k] === qc[i]) i++; if (i === qc.length && qc.length >= 4) return 3; }
  if (qc.length >= 4) {
    for (let len = qc.length - 1; len <= qc.length + 1; len++) for (let st = 0; st + len <= tc.length; st++) if (fzDist(qc, tc.slice(st, st + len)) <= 1) return 4;
  }
  return -1;
}
/* Search: every word typed must appear in the test name, category or plain description,
   so "sugar", "thyroid" or "fever" also find the right tests. Name matches come first. */
function testRank(t, words) {
  const name = t.name.toLowerCase(), pl = CAT_INFO[t.catKey] ? CAT_INFO[t.catKey].plain : "", all = (name + " " + t.cat + " " + pl + " " + t.desc).toLowerCase();
  if (!words.every((w) => all.includes(w))) return -1;
  if (name.startsWith(words[0])) return 0;
  if (words.every((w) => name.includes(w))) return 1;
  const nd = (name + " " + t.desc).toLowerCase();
  return words.every((w) => nd.includes(w)) ? 2 : 3;   // the test itself first, tests that only share a category last
}
const XRAY_RE = /x[\s-]?ray|imaging|scan|radiolog/i;
const XRAY_MSG = "X-ray imaging is not booked online. Please call the lab on 8217654091 or visit us.";
function searchTests(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return TESTS.slice();
  const hits = (t) => { const nd = (t.name + " " + t.desc).toLowerCase(); return words.reduce((n, w) => n + nd.split(w).length - 1, 0); };
  const strict = TESTS.map((t) => [t, testRank(t, words)]).filter((x) => x[1] >= 0)
    .sort((a, b) => a[1] - b[1] || hits(b[0]) - hits(a[0]) || a[0].name.localeCompare(b[0].name)).map((x) => x[0]);
  /* forgiving extras: partial words, dots/spaces ignored, small typos */
  const have = new Set(strict);
  const extra = TESTS.filter((t) => !have.has(t)).map((t) => { const a = fuzzyScore(q, t.name), pl = CAT_INFO[t.catKey] ? CAT_INFO[t.catKey].plain : "", b = fuzzyScore(q, pl); return [t, a >= 0 ? a : (b >= 0 ? b + 1 : -1)]; }).filter((x) => x[1] >= 0)
    .sort((a, b) => a[1] - b[1] || a[0].name.localeCompare(b[0].name)).map((x) => x[0]);
  return strict.concat(extra);
}

/* Catalogue: category tiles, then a compact list. Search looks through every test. */
const state = { cats: new Set(), q: "", more: false };   // several groups can be open at the same time
const tilesEl = $("#tiles"), headEl = $("#catHead");
/* Plain-language names for each lab section, so nobody needs to know words like "Haematology" */
const CAT_INFO = {
  H: { e: "🩸", plain: "Blood Count & Anaemia", what: "Looks at your blood cells. Shows tiredness from low haemoglobin, infections, and low platelets in dengue." },
  B: { e: "🍬", plain: "Sugar, Kidney & Body Chemistry", what: "Measures sugar, kidney health, uric acid and body salts in your blood." },
  L: { e: "❤️", plain: "Cholesterol & Heart Fats", what: "Checks the fats in your blood that affect your heart." },
  V: { e: "🌿", plain: "Liver Health", what: "Shows how well your liver works. Used for jaundice, fatty liver and before some medicines." },
  O: { e: "🦋", plain: "Thyroid & Hormones", what: "Checks thyroid and other hormones, and the pregnancy test." },
  R: { e: "🛡️", plain: "Fever & Infection Antibody Tests", what: "Looks for signs your body is fighting typhoid, dengue, hepatitis, HIV, arthritis and more." },
  M: { e: "🦠", plain: "Germ Culture & Antibiotic Test", what: "Grows germs from urine, pus, throat or blood to find the infection and the antibiotic that works." },
  U: { e: "💧", plain: "Urine Tests", what: "Checks urine for infection, sugar, protein and kidney problems." },
  S: { e: "🧫", plain: "Stool Tests", what: "Finds stomach infections, worms and hidden blood." }
};
const CAT_SVG = {
  H: '<path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/><path d="M9.5 14.5a2.6 2.6 0 0 0 2.2 2"/>',
  B: '<path d="M9 3h6"/><path d="M10 3v6l-5.2 9.2A2 2 0 0 0 6.6 21h10.8a2 2 0 0 0 1.8-2.8L14 9V3"/><path d="M7.6 15h8.8"/>',
  L: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/><path d="M7.5 12.5h2l1.4-2.4 2.2 4.4 1.4-2H16.5"/>',
  V: '<path d="M3.5 11c0-3.4 3.6-5.5 8.5-5.5 5 0 8.5 2.2 8.5 5.2 0 4.6-4 8-9 8-2 0-3.2-1-3.2-2.8 0-1.8-3.3-1.2-4.8-4.9z"/><path d="M14 9.5c1 .3 2 1 2.4 2"/>',
  O: '<path d="M12 8.5C10.6 5.6 6 5.2 5 8.4c-.9 2.8 1.6 6 5 5.6 1.4-.2 2-.9 2-2"/><path d="M12 8.5c1.4-2.9 6-3.3 7-.1.9 2.8-1.6 6-5 5.6-1.4-.2-2-.9-2-2"/><path d="M12 8.5v10.5"/>',
  R: '<path d="M12 3l7.5 3v5.3c0 4.6-3.2 8.1-7.5 9.7-4.3-1.6-7.5-5.1-7.5-9.7V6z"/><path d="M8.8 12l2.3 2.3 4.2-4.6"/>',
  M: '<path d="M3.5 11h17"/><path d="M4.5 11v2.8A4.2 4.2 0 0 0 8.7 18h6.6a4.2 4.2 0 0 0 4.2-4.2V11"/><circle cx="9" cy="7" r="1.6"/><circle cx="14.5" cy="6" r="1.1"/><circle cx="13" cy="8.6" r=".8"/>',
  U: '<path d="M6 3.5h12V7H6z"/><path d="M7 7l1 13h8l1-13"/><path d="M7.8 13h8.4"/>',
  S: '<path d="M9 3h6"/><path d="M10 3v13.2a2 2 0 0 0 4 0V3"/><path d="M10 10.5h4"/><circle cx="12" cy="16.6" r=".7"/>'
};
function catIcon(key, cls) {
  const sp = document.createElement("span"); sp.className = "cat-svg" + (cls ? " " + cls : ""); sp.setAttribute("aria-hidden", "true");
  sp.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + (CAT_SVG[key] || CAT_SVG.B) + "</svg>";
  return sp;
}
Object.entries(CATS).forEach(([key, label]) => {
  const list = TESTS.filter((t) => t.catKey === key);
  const info = CAT_INFO[key] || { e: key, plain: label, what: "" };
  const b = h("button", "tile");
  b.type = "button"; b.dataset.cat = key;
  b.setAttribute("aria-label", info.plain + " (" + label + "), " + list.length + " tests");
  b.append(catIcon(key, "ico"), h("b", "", info.plain), h("span", "tile-lab", "Lab name: " + label), h("span", "tile-what", info.what), h("span", "tile-n", list.length + " tests"));
  b.addEventListener("click", () => { setCat(key); $("#tests").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); });
  tilesEl.append(b);
});
function setCat(key) {
  state.cats = key === "all" ? new Set() : new Set([key]);
  state.more = false;
  renderCatalogue();
}
/* Add or remove one group from the open groups (the chips above the list) */
function toggleCat(key) {
  if (state.cats.has(key)) state.cats.delete(key); else state.cats.add(key);
  state.more = false;
  renderCatalogue();
}
function renderCatalogue() {
  const q = state.q.trim().toLowerCase();
  const limit = matchMedia("(max-width:640px)").matches ? 8 : 12;
  const out = $("#results"), count = $("#count");
  out.replaceChildren(); headEl.replaceChildren();
  const many = state.cats.size > 1;
  tilesEl.hidden = !!(q || state.cats.size);
  headEl.hidden = !(state.cats.size && !q);
  if (!tilesEl.hidden) { count.textContent = TESTS.length + " tests in " + Object.keys(CATS).length + " categories"; return; }
  const list = (q ? searchTests(q) : TESTS).filter((t) => q || !state.cats.size || state.cats.has(t.catKey));
  if (!headEl.hidden) {
    headEl.append(btn("‹ All categories", "btn btn-o back-btn", () => setCat("all")));
    const chips = h("div", "cat-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "Choose one or more groups");
    Object.keys(CATS).forEach((k) => {
      const ci = CAT_INFO[k] || { e: k, plain: CATS[k] }, on = state.cats.has(k);
      const c = btn((on ? "✓ " : "") + ci.plain, "cat-chip" + (on ? " on" : ""), () => toggleCat(k));
      c.prepend(catIcon(k, "chip-ic"));
      c.setAttribute("aria-pressed", String(on));
      chips.append(c);
    });
    headEl.append(chips);
    if (!many) { const k = [...state.cats][0], ci = CAT_INFO[k]; if (ci) headEl.append(h("p", "cat-what", ci.what + " (Lab name: " + CATS[k] + ")")); }
    else headEl.append(h("p", "cat-what", "Showing " + state.cats.size + " groups together. Tap a group above to add or remove it."));
  }
  count.textContent = list.length + (list.length === 1 ? " test" : " tests") + (q ? " found" : "");
  out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
  if (!list.length) {
    out.append(h("div", "empty", XRAY_RE.test(q || "") ? XRAY_MSG : "No tests match your search. Try a shorter name."));
    return;
  }
  (state.more ? list : list.slice(0, limit)).forEach((t) => {
    const r = h("article", "row");
    const name = h("div", "name");
    name.append(btn(t.name, "link-btn", () => openDetail(t.id), "View details for " + t.name));
    name.append(h("span", "row-desc", t.desc));
    if (q || many) name.append(h("span", "tag", t.cat));
    r.append(name, addBtn(t.id, "btn btn-o rb"));
    out.append(r);
  });
  if (!state.more && list.length > limit) {
    out.append(btn("Show " + (list.length - limit) + " more", "btn btn-o show-more", () => { state.more = true; renderCatalogue(); }));
  }
}
$("#q").addEventListener("input", (e) => { state.q = e.target.value; state.more = false; renderCatalogue(); });
renderCatalogue();

/* "What do you need?" picker: people choose a worry in plain words and see the right tests, no medical terms needed */
const NEEDS = [
  { e: "🌡️", t: "Fever / feeling unwell", why: "Doctors usually start with these to find the cause of a fever, body pain or weakness.", pkg: null, tests: ["CBC", "ESR", "CRP", "Widal", "Dengue NS1, IgM, IgG", "Malarial Parasites"] },
  { e: "🍬", t: "Sugar / Diabetes", why: "Shows your sugar level now and over the last 3 months, and whether sugar has touched your kidneys.", pkg: "Diabetes Care", tests: ["FBS (Fasting Blood Sugar)", "PPBS (Post-Prandial Blood Sugar)", "Glycosylated Hb (HbA1c)"] },
  { e: "🦋", t: "Thyroid", why: "Checks if your thyroid is underactive or overactive. Used for weight change, tiredness, hair fall and periods.", pkg: "Thyroid Profile", tests: ["T3, T4, TSH"] },
  { e: "❤️", t: "Heart & Cholesterol", why: "Shows the fats in your blood that can block the heart, plus heart muscle markers.", pkg: "Heart Health", tests: ["Lipid Profile", "CRP"] },
  { e: "🌿", t: "Liver / Jaundice", why: "Shows how your liver is working, and the yellow colour (bilirubin) in jaundice.", pkg: null, tests: ["Liver Function Test (LFT)", "T. Bilirubin", "D. Bilirubin", "SGPT"] },
  { e: "🫘", t: "Kidney / Uric acid", why: "Shows if your kidneys are cleaning the blood well. Uric acid is linked to joint pain and stones.", pkg: null, tests: ["RFT (Renal Function Test)", "Urea", "S. Creatinine", "Uric Acid", "Urine Albumin"] },
  { e: "🩸", t: "Weakness / Anaemia", why: "Checks haemoglobin (the red part of blood that carries oxygen). Low levels cause tiredness and paleness.", pkg: null, tests: ["CBC", "HB%", "Peripheral Smear", "ESR"] },
  { e: "🧪", t: "Full body checkup", why: "Not sure what you need? A ready group of common tests, picked by age and need.", pkg: "Full Body Checkup", more: ["Basic Health Check", "Senior Citizen", "Women's Wellness"], tests: [] },
  { e: "🤰", t: "Pregnancy", why: "Confirms pregnancy and covers the usual early checks for mother and baby.", pkg: null, tests: ["Pregnancy Test", "B-HCG", "Blood Group & Rh", "CBC", "GTT (Glucose Tolerance Test)"] },
  { e: "💧", t: "Urine burning / infection", why: "Finds urine infection and the right antibiotic, and checks for sugar or protein in urine.", pkg: null, tests: ["Urine Microscopy", "Urine (Microbiology)", "Urine Sugar", "Urine Albumin"] }
];
(function needPicker() {
  const box = $("#need"); if (!box) return;
  box.append(h("p", "need-q", "Not sure which test? Tap what you need"));
  const tg = h("button", "need-toggle"); tg.type = "button"; tg.setAttribute("aria-expanded", "false");
  tg.append(h("b", "", "Not sure which test? Tap here"), h("i", "", "\u25BE"));
  tg.addEventListener("click", () => { const o = !box.classList.contains("open"); box.classList.toggle("open", o); tg.setAttribute("aria-expanded", String(o)); });
  box.prepend(tg);
  const row = h("div", "need-row"), panel = h("div", "need-panel"); panel.hidden = true; panel.setAttribute("aria-live", "polite");
  const find = (name) => TEST_MAP.get(slug(name));
  const pkgOf = (name) => PACKAGES.find((p) => p.name === name);
  let openIdx = -1;
  function show(i) {
    const n = NEEDS[i];
    $$("button", row).forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    panel.replaceChildren();
    panel.append(h("h3", "", n.t), h("p", "need-why", n.why));
    [n.pkg].concat(n.more || []).filter(Boolean).forEach((name, k) => {
      const p = pkgOf(name); if (!p) return;
      const r = h("div", "need-item need-pkg"), d = h("div", "need-name");
      d.append(h("b", "", (k === 0 ? "Best ready group: " : "") + p.name), h("span", "", p.desc + " Includes " + p.tests.length + " tests."));
      r.append(d, addBtn(p.id, "btn btn-p rb")); panel.append(r);
    });
    const tests = n.tests.map(find).filter(Boolean);
    if (tests.length) panel.append(h("p", "need-sub", n.pkg ? "Or pick single tests:" : "Tests usually done for this:"));
    tests.forEach((t) => {
      const r = h("div", "need-item"), d = h("div", "need-name");
      d.append(btn(t.name, "link-btn", () => openDetail(t.id), "What is " + t.name + "?"), h("span", "", t.desc));
      r.append(d, addBtn(t.id, "btn btn-o rb")); panel.append(r);
    });
    panel.append(h("p", "small need-note", "These are common tests, not a diagnosis. Your doctor decides what you need. Tap a test name to read what it checks."));
    panel.hidden = false; openIdx = i;
  }
  NEEDS.forEach((n, i) => {
    const b = h("button", "need-chip"); b.type = "button"; b.setAttribute("aria-pressed", "false");
    b.append(h("b", "", n.t));
    b.addEventListener("click", () => {
      if (openIdx === i) { panel.hidden = true; openIdx = -1; b.setAttribute("aria-pressed", "false"); return; }
      show(i); if (IS_MOBILE) panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    });
    row.append(b);
  });
  box.append(row, panel);
})();
/* Open the catalogue dropdown and jump to it, optionally with a search term */
function openCatalogue(term) {
  if (isPhone()) { openPicker(term); return; }   // phones: one simple "Choose your tests" sheet
  if (term != null) { $("#q").value = term; state.q = term; setCat("all"); }
  $("#tests").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}
$$('a[href="#tests"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openCatalogue(); }));

/* Hero search: tapping the box lists ALL tests (grouped by category). Typing narrows the list.
   Tapping a test adds it straight to My Tests. */
const heroQ = $("#heroQ"), suggest = $("#heroSuggest");
let sugItems = [], sugActive = -1;
function hideSuggest() {
  suggest.hidden = true; sugActive = -1;
  heroQ.setAttribute("aria-expanded", "false");
  heroQ.removeAttribute("aria-activedescendant");
}
function setActive(i) {
  const lis = $$("li[role=option]", suggest);
  lis.forEach((li, n) => li.setAttribute("aria-selected", String(n === i)));
  sugActive = i;
  if (i >= 0) { heroQ.setAttribute("aria-activedescendant", lis[i].id); lis[i].scrollIntoView({ block: "nearest" }); }
  else heroQ.removeAttribute("aria-activedescendant");
}
function addFromSearch(t, btnEl) { onAddTap(t.id, btnEl); if (IS_MOBILE && document.activeElement === heroQ) heroQ.blur(); }   // phone: keyboard goes away after adding a test
function renderSuggest() {
  const q = heroQ.value.trim();
  suggest.replaceChildren();
  sugActive = -1;
  if (!q) { sugItems = []; hideSuggest(); return; }   // nothing typed: do not list all tests
  sugItems = searchTests(q);
  suggest.append(h("li", "sg-head", q
    ? sugItems.length + (sugItems.length === 1 ? " test found. Tap it to add." : " tests found. Tap a test to add it.")
    : "All " + TESTS.length + " tests. Tap a test to add it to My Tests."));
  if (!sugItems.length) suggest.append(h("li", "sg-none", XRAY_RE.test(q) ? XRAY_MSG : "No test matches. Try a shorter word, or tap Browse."));
  let lastCat = "";
  sugItems.forEach((t, i) => {
    if (!q && t.cat !== lastCat) { lastCat = t.cat; suggest.append(h("li", "sg-grp", t.cat)); }
    const li = h("li", "sg-item");
    li.id = "sg-" + i;
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", "false");
    const main = h("span", "sg-main"), label = h("span", "sg-name");
    const lq = q.toLowerCase(), at = lq ? t.name.toLowerCase().indexOf(lq) : -1;
    if (at >= 0) label.append(t.name.slice(0, at), h("mark", "", t.name.slice(at, at + lq.length)), t.name.slice(at + lq.length));
    else label.textContent = t.name;
    main.append(label, h("span", "sg-desc", t.desc));
    const add = addBtn(t.id, "sg-add rb");
    add.tabIndex = -1;
    li.append(main, h("span", "sg-cat", q ? t.cat : ""), add);
    li.addEventListener("mousedown", (e) => e.preventDefault());
    li.addEventListener("click", (e) => { if (!e.target.closest("button")) addFromSearch(t, add); });
    add.addEventListener("mousedown", (e) => e.preventDefault());
    suggest.append(li);
  });
  suggest.hidden = false;
  suggest.scrollTop = 0;
  heroQ.setAttribute("aria-expanded", "true");
}
suggest.addEventListener("touchmove", () => { if (document.activeElement === heroQ) heroQ.blur(); }, { passive: true });
/* phone: when the search box is tapped, bring it to the top so the list is not hidden behind the keyboard */
heroQ.addEventListener("focus", () => { if (IS_MOBILE) setTimeout(() => $("#heroSearch").scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }), 250); });
heroQ.addEventListener("input", renderSuggest);
heroQ.addEventListener("focus", renderSuggest);
heroQ.addEventListener("click", () => { if (suggest.hidden) renderSuggest(); });
heroQ.addEventListener("keydown", (e) => {
  const open = !suggest.hidden && sugItems.length;
  if (e.key === "ArrowDown") { e.preventDefault(); if (suggest.hidden) renderSuggest(); else if (open) setActive((sugActive + 1) % sugItems.length); }
  else if (e.key === "ArrowUp" && open) { e.preventDefault(); setActive((sugActive - 1 + sugItems.length) % sugItems.length); }
  else if (e.key === "Tab") hideSuggest();
  else if (e.key === "Escape" && !suggest.hidden) { e.stopPropagation(); hideSuggest(); }
});
document.addEventListener("click", (e) => { if (!e.target.closest("#heroSearch") && !e.target.closest(".hero-chips")) hideSuggest(); });
$("#heroSearch").addEventListener("submit", (e) => {
  e.preventDefault();
  if (sugActive >= 0 && sugItems[sugActive]) { addFromSearch(sugItems[sugActive], $("#sg-" + sugActive + " button")); return; }
  hideSuggest();
  if (IS_MOBILE) heroQ.blur();
  openCatalogue(heroQ.value);
});
$$(".hero-chips button").forEach((b) => b.addEventListener("click", () => {
  heroQ.value = b.dataset.q;
  if (IS_MOBILE) { renderSuggest(); $("#heroSearch").scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }); }   // phone: NO keyboard, just the matching tests
  else { heroQ.focus(); renderSuggest(); }
}));

/* Popular tests slider: arrows scroll one card at a time */
(function popularSlider() {
  const track = $("#popularGrid"), prev = $("#popPrev"), next = $("#popNext");
  const stepBy = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 20 : 300; };
  const sync = () => {
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  };
  prev.addEventListener("click", () => track.scrollBy({ left: -stepBy(), behavior: reduceMotion ? "auto" : "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: stepBy(), behavior: reduceMotion ? "auto" : "smooth" }));
  track.addEventListener("scroll", sync, { passive: true });
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev.click(); }
  });
  window.addEventListener("resize", sync);

  /* Auto-scroll: drifts left, pauses on hover, focus or touch, loops back to the start */
  if (!reduceMotion) {
    let pos = 0, paused = false, resumeT = 0, wait = 0, last = 0, vis = true;
    const SPEED = 40; // pixels per second
    const hold = (on) => { paused = on; track.style.scrollSnapType = on ? "" : "none"; if (on) pos = track.scrollLeft; };
    const pause = () => { clearTimeout(resumeT); hold(true); };
    const resume = (d) => { clearTimeout(resumeT); resumeT = setTimeout(() => hold(false), d || 0); };
    track.addEventListener("mouseenter", pause);
    track.addEventListener("mouseleave", () => resume(300));
    track.addEventListener("focusin", pause);
    track.addEventListener("focusout", () => resume(300));
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("touchend", () => resume(3000), { passive: true });
    [prev, next].forEach((b) => { b.addEventListener("mouseenter", pause); b.addEventListener("mouseleave", () => resume(300)); b.addEventListener("click", () => { pause(); resume(3500); }); });
    track.addEventListener("scroll", () => { if (paused) pos = track.scrollLeft; }, { passive: true });
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { threshold: 0.1 }).observe(track);
    const tick = (t) => {
      const dt = Math.min(64, t - (last || t)); last = t;
      if (!paused && vis && !document.hidden) {
        const max = track.scrollWidth - track.clientWidth;
        if (wait > 0) { wait -= dt; if (wait <= 0) { pos = 0; track.scrollLeft = 0; wait = 0; } }
        else if (pos >= max - 1) { wait = 1200; }
        else { pos = Math.min(max, pos + SPEED * dt / 1000); track.scrollLeft = pos; }
      }
      requestAnimationFrame(tick);
    };
    hold(false);
    requestAnimationFrame(tick);
  }
  sync();
})();

/* =====================================================================
   FAQ
   ===================================================================== */

(function faqTabs() {
  const tabs = $("#faqTabs"), list = $("#faqList");
  let current = 0;
  function renderList() {
    list.replaceChildren();
    list.setAttribute("aria-labelledby", "faq-tab" + current);
    FAQ_GROUPS[current].items.forEach(([q, a], i) => {
      const item = h("div", "faq-item"), hd = h("h3");
      const trig = h("button", "faq-q", q);
      trig.type = "button"; trig.id = "faq-q" + i;
      trig.setAttribute("aria-expanded", "false"); trig.setAttribute("aria-controls", "faq-p" + i);
      const panel = h("div", "faq-p"), inner = h("div");
      panel.id = "faq-p" + i; panel.setAttribute("role", "region"); panel.setAttribute("aria-labelledby", trig.id);
      inner.append(h("p", "", a)); panel.append(inner);
      trig.addEventListener("click", () => {
        const open = trig.getAttribute("aria-expanded") === "true";
        trig.setAttribute("aria-expanded", String(!open)); panel.classList.toggle("open", !open);
      });
      hd.append(trig); item.append(hd, panel); list.append(item);
    });
  }
  function select(i, focus) {
    current = i;
    $$("button", tabs).forEach((b, n) => { b.setAttribute("aria-selected", String(n === i)); b.tabIndex = n === i ? 0 : -1; b.classList.toggle("on", n === i); });
    renderList();
    if (focus) $$("button", tabs)[i].focus();
  }
  FAQ_GROUPS.forEach((g, i) => {
    const b = h("button", "faq-tab", g.label);
    b.type = "button"; b.id = "faq-tab" + i; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "faqList");
    b.addEventListener("click", () => select(i));
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); select((i + 1) % FAQ_GROUPS.length, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); select((i - 1 + FAQ_GROUPS.length) % FAQ_GROUPS.length, true); }
    });
    tabs.append(b);
  });
  select(0);
})();

/* =====================================================================
   FEEDBACK FORM: emails the message to the lab inbox (via FormSubmit)
   ===================================================================== */
(function feedback() {
  const f = $("#feedbackForm");
  if (!f) return;
  const name = $("#fbName"), msg = $("#fbMsg"), status = $("#fbStatus"), sendBtn = $("#fbSend"), alt = $("#fbAlt");
  const openedAt = Date.now();
  let lastFb = 0;
  try { lastFb = +sessionStorage.getItem("ssdl_lastfb") || 0; } catch (e) {}
  const setErr = (id, text, el) => { $("#e-" + id).textContent = text; el.setAttribute("aria-invalid", text ? "true" : "false"); };
  const say = (t, bad) => { status.textContent = t; status.className = bad ? "err" : "ok"; };
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    setErr("fbname", "", name); setErr("fbmsg", "", msg); say(""); alt.hidden = true;
    let bad = null;
    const nm = clean(name.value, 60);
    if (nm.length < 2) { setErr("fbname", "Please enter your name.", name); bad = bad || name; }
    else if (!NAME_OK.test(nm)) { setErr("fbname", "Use letters only in the name.", name); bad = bad || name; }
    if (msg.value.trim().length < 3) { setErr("fbmsg", "Please write your message.", msg); bad = bad || msg; }
    if (bad) { bad.focus(); return; }
    if ($("#fbHoney").value) return;   // spam trap
    if (Date.now() - lastFb < 30000) { say("Please wait a few seconds before sending again.", true); return; }
    const fbName = nm, fbMsg = cleanLines(msg.value, 1000);
    sendBtn.disabled = true; sendBtn.textContent = "Sending…";
    let ok = false;
    if (BOOKING_API) {
      try {
        const r = await fetchTimeout(BOOKING_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "feedback", name: fbName, message: fbMsg, hp: $("#fbHoney").value, ft: Date.now() - openedAt }) }, 20000);
        const j = await r.json(); ok = !!(j && j.ok);
      } catch (err) {}
    }
    if (ok) {
      lastFb = Date.now(); try { sessionStorage.setItem("ssdl_lastfb", String(lastFb)); } catch (e2) {}
      f.reset(); say("Thank you! Your feedback has been sent to the lab.");
    } else {
      say("We could not send your feedback just now. Your message is still here. Please try again, or send it on WhatsApp.", true);
      const a = h("a", "btn btn-o", "Send on WhatsApp"); a.href = "https://wa.me/918217654091?text=" + encodeURIComponent("Feedback from " + fbName + ":\n" + fbMsg); a.target = "_blank"; a.rel = "noopener noreferrer";
      alt.replaceChildren(a); alt.hidden = false;
    }
    sendBtn.disabled = false; sendBtn.textContent = "Send Feedback";
  });
})();
$("#waFab").addEventListener("click", () => openCart());
   // hidden until a WhatsApp number is set

/* =====================================================================
   NAVIGATION, SCROLL EFFECTS AND ANIMATION
   ===================================================================== */
const nav = $("#mainNav"), menuBtn = $("#menuBtn"), scrim = $("#scrim");
function setMenu(open) {
  nav.classList.toggle("open", open);
  scrim.hidden = !open;
  [".site-header ~ main", "main", ".site-footer", ".tabbar"].forEach((q) => { const e = document.querySelector(q); if (e) e.inert = open; });
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
scrim.addEventListener("click", () => setMenu(false));
$$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setMenu(false); menuBtn.focus(); } });

// Scroll progress, back-to-top and hero parallax share one rAF-throttled handler
const bar = $("#progress"), toTop = $("#toTop"), heroImg = $("#heroImg"), heroArt = $("#heroArt");
/* Hero headline: the words appear one by one (the full text stays readable for screen readers) */
(function heroWords() {
  const hd = $(".hero h1");
  if (!hd || reduceMotion) return;
  const text = hd.textContent.trim();
  hd.setAttribute("aria-label", text);
  hd.textContent = "";
  text.split(/\s+/).forEach((w, i) => {
    const sp = h("span", "hw", w);
    sp.style.setProperty("--w", i); sp.setAttribute("aria-hidden", "true");
    hd.append(sp, document.createTextNode(" "));
  });
})();
// Hero video: hide the SVG fallback once it plays; respect reduced motion
function heavyConnection() {
  const c = navigator.connection || {};
  return !!c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "") || window.matchMedia("(max-width: 767px)").matches;
}
(function heroVideo() {
  const v = heroImg, fig = v.closest(".hero-photo");
  const on = () => { if (v.currentTime > 0 && !v.paused) fig.classList.add("vid-on"); };
  ["playing", "timeupdate"].forEach((ev) => v.addEventListener(ev, on));
  on();
  if (reduceMotion) { v.removeAttribute("autoplay"); v.removeAttribute("loop"); v.pause(); }
  else if (!heavyConnection()) { v.playbackRate = 0.8; v.play?.().catch(() => {}); }   // slightly slower video; skipped on phones, slow or data-saver connections
  document.addEventListener("visibilitychange", () => { if (reduceMotion) return; if (document.hidden) v.pause(); else if (!heavyConnection()) v.play?.().catch(() => {}); });
})();
let ticking = false;
function onScroll() {
  const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
  toTop.hidden = y < 700;
  if (!reduceMotion) {
    document.documentElement.style.setProperty("--sy", Math.min(y, 2500));
    if (y < 900) { const t = "translateY(" + (y * 0.05) + "px)"; heroImg.style.transform = t; heroArt.style.transform = t; }
  }
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
toTop.addEventListener("click", () => { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); $("#home").focus?.(); });

// Active nav link
if ("IntersectionObserver" in window) {
  const links = $$(".nav a");
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["home", "tests", "why", "contact"].forEach((id) => { const el = $("#" + id); if (el) spy.observe(el); });
}

// Reveal (staggered via --i) and count-up
function countUp(el) {
  const end = Number(el.dataset.count), suffix = el.dataset.suffix || "";
  if (reduceMotion || !end) { el.textContent = end + suffix; return; }
  const start = performance.now(), dur = 1200;
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
$$(".sec-h").forEach((el) => el.classList.add("reveal"));
$$(".split > div:first-child, .contact-grid > div:first-child").forEach((el) => el.classList.add("fx-left"));
$$(".split > figure, .form-card").forEach((el) => el.classList.add("fx-right"));
$$(".wide-photo, .banner").forEach((el) => el.classList.add("fx-zoom"));
$$(".lab-tile").forEach((el, i) => { el.style.setProperty("--i", i); el.addEventListener("click", () => { el.classList.remove("tap"); void el.offsetWidth; el.classList.add("tap"); }); });
$$(".steps li").forEach((el, i) => el.style.setProperty("--i", i % 6));
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries, o) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    o.unobserve(en.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
} else {
  $$(".reveal").forEach((el) => el.classList.add("in"));
}

$$(".fb-photo img").forEach((img) => {
  const gone = () => img.remove();
  if (img.complete && img.naturalWidth === 0) gone();
  img.addEventListener("error", gone);
});
/* Hide a photo slot whose file is missing so the instrument art shows through */
$$(".photo img").forEach((img) => {
  const miss = () => img.parentElement.classList.add("nophoto");
  if (img.complete && img.naturalWidth === 0) miss();
  img.addEventListener("error", miss);
});

/* INITIAL RENDER */
renderCatalogue();
/* Premium scroll interactions */
(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const progress = document.getElementById("progress");
  const navLinks = [
    ...document.querySelectorAll("#mainNav a[href^='#']")
  ];

  if (!header) return;

  let ticking = false;

  function updateScrollEffects() {
    const scrollTop = window.scrollY;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle("scrolled", scrollTop > 12);

    if (progress) {
      const percentage =
        maxScroll > 0 ? scrollTop / maxScroll : 0;

      progress.style.transform =
        `scaleX(${Math.min(1, Math.max(0, percentage))})`;
    }

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });

  updateScrollEffects();

  // Highlight the current navigation destination.
  const sections = navLinks
    .map(link => {
      const target = document.querySelector(link.getAttribute("href"));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (!visible.length) return;

      const current = sections.find(
        section => section.target === visible[0].target
      );

      if (!current) return;

      navLinks.forEach(link => {
        if (link === current.link) {
          link.classList.add("active");
          link.setAttribute("aria-current", "location");
        } else {
          link.classList.remove("active");
          link.removeAttribute("aria-current");
        }
      });
    }, {
      rootMargin: "-20% 0px -60% 0px",
      threshold: [0, 0.25, 0.5]
    });

    sections.forEach(section => observer.observe(section.target));
  }

  // Keep the existing reveal animations, but ensure content
  // remains accessible if IntersectionObserver is unavailable.
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(element => {
      element.classList.add("in");
    });
  }
})();


/* Hero: the "Since 1992" animation is always on. The ring draws and the year counts up once on load. */
(() => {
  const hero = document.getElementById("home");
  if (!hero) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const num = hero.querySelector(".hy-num b");
  const count = () => {
    const t0 = performance.now();
    (function tick(now) {
      const p = Math.min((now - t0) / 1600, 1);
      if (num) num.textContent = String(Math.round(1900 + (SINCE_YEAR - 1900) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  };
  setTimeout(() => { hero.classList.add("yrs-on"); count(); }, 400);
})();

/* Mobile app layer: lock scroll behind the menu, highlight the active tab-bar item */
(() => {
  const nav = document.getElementById("mainNav");
  if (nav) new MutationObserver(() => document.documentElement.classList.toggle("no-scroll", nav.classList.contains("open")))
    .observe(nav, { attributes: true, attributeFilter: ["class"] });
  matchMedia("(min-width:901px)").addEventListener?.("change", (e) => { if (e.matches) setMenu(false); });
  const tabs = [...document.querySelectorAll(".tabbar a[data-sec]")];
  if (!tabs.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) tabs.forEach((a) => a.classList.toggle("on", a.dataset.sec === en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  tabs.forEach((a) => { const el = document.getElementById(a.dataset.sec); if (el) io.observe(el); });
})();




/* ===== How-to-book video popup ===== */
(function howTo() {
  const dlg = $("#howDialog"), vid = $("#howVid"), box = vid.parentElement;
  let note = null;
  const stop = () => { try { vid.pause(); } catch (e) {} };
  const clearNote = () => { if (note) { note.remove(); note = null; } };
  /* If no video format could be loaded, say so instead of showing a dead player */
  vid.addEventListener("error", () => {
    if (vid.networkState !== 3 || note) return;                       // 3 = no usable source
    note = h("p", "how-fail", "The video could not load. Please check your internet and try again, or follow the four steps below.");
    box.after(note);
  }, true);
  const howBtnEl = $("#howBtn"); if (howBtnEl) howBtnEl.addEventListener("click", () => {
    dlg.showModal();
    try {
      if (note || vid.error || vid.networkState === 3) { clearNote(); vid.load(); }   // try again from scratch
      else if (vid.readyState > 0) vid.currentTime = 0;
      const p = vid.play(); if (p && p.catch) p.catch(() => {});      // if the browser refuses, the player controls are there
    } catch (e) {}
  });
  $("#howClose").addEventListener("click", () => dlg.close());
  $("#howGo").addEventListener("click", () => { dlg.close(); openCart(); });
  dlg.addEventListener("close", stop);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
})();

/* =====================================================================
   FIRST-VISIT BOOKING GUIDE
   Shown once, only to a new visitor: no earlier visit remembered on this
   device and nothing already in My Tests. Skip, Done, Esc, or adding a
   test yourself all mark it as seen, so it never returns.
   Test it again any time by opening the site with ?guide=1 at the end of
   the address.
   ===================================================================== */
(function bookingGuide() {
  const KEY = "ssdl_guide_seen";
  const forced = /[?&]guide=1(&|$)/.test(location.search);
  let seen = false;
  try { seen = !!localStorage.getItem(KEY); } catch (e) { return; }   // no storage: stay quiet rather than nag every visit
  if (!forced && (seen || cart.length)) return;

  const mobile = matchMedia("(max-width:768px)");
  const visible = (q) => { const e = $(q); return e && e.getBoundingClientRect().width > 0 ? e : null; };
  const STEPS = [
    { t: "1. Pick your test", p: "Type the test name here. Then tap + to add it.",
      target: () => visible("#heroSearch") },
    { t: "2. Open My Tests", p: "Tap here to see the tests you picked.",
      target: () => visible(".tabbar .tb-book") || visible("#cartBtn"), near: true },
    { t: "3. Book your slot", p: "Pick today or tomorrow, fill your details and tap Book. Your booking is pending until the lab confirms it on WhatsApp within 30 minutes.",
      target: () => null }
  ];

  let i = 0, card = null, hl = null, timer = null;
  const markSeen = () => { try { localStorage.setItem(KEY, "1"); } catch (e) {} };
  function clearHl() { if (hl) hl.classList.remove("tip-hl"); hl = null; }
  function close() {
    markSeen(); clearHl(); clearTimeout(timer);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("ssdl:added", close);
    if (!card) return;
    card.classList.remove("show");
    const c = card; card = null;
    setTimeout(() => c.remove(), 350);
  }
  function onKey(e) { if (e.key === "Escape" && !document.querySelector("dialog[open]")) close(); }

  function render() {
    const s = STEPS[i], last = i === STEPS.length - 1;
    clearHl();
    card.replaceChildren();
    const dots = h("div", "tip-dots");
    dots.setAttribute("aria-hidden", "true");
    STEPS.forEach((_, k) => dots.append(h("i", k === i ? "on" : "")));
    const row = h("div", "tip-row");
    row.append(
      btn("Skip", "link-btn tip-skip", close),
      btn(last ? "Done" : "Next", "btn btn-p tip-next", () => { if (last) close(); else { i++; render(); } })
    );
    card.append(dots, h("h3", "", s.t), h("p", "", s.p), row);
    card.setAttribute("aria-label", "How to book, step " + (i + 1) + " of " + STEPS.length);

    // reset placement, then point at the real button
    card.style.top = card.style.right = "";
    const el = s.target();
    if (el) {
      hl = el; el.classList.add("tip-hl");
      if (!mobile.matches && s.near) {
        const r = el.getBoundingClientRect();
        card.style.top = Math.round(r.bottom + 14) + "px";
        card.style.right = Math.max(12, Math.round(innerWidth - r.right)) + "px";
        card.style.bottom = "auto"; card.style.left = "auto";
      } else { card.style.bottom = card.style.left = ""; }
      const r2 = el.getBoundingClientRect();
      if (r2.top < 70 && !s.near || r2.bottom > innerHeight - 90 && !s.near) el.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    } else { card.style.bottom = card.style.left = ""; }
    card.querySelector(".tip-next").focus({ preventScroll: true });
  }

  function show() {
    if (document.querySelector("dialog[open]")) return;   // never interrupt a dialog; they will see it next visit
    card = h("section", "tip");
    card.setAttribute("role", "region");
    card.setAttribute("aria-live", "polite");
    document.body.append(card);
    render();
    requestAnimationFrame(() => card && card.classList.add("show"));
    document.addEventListener("keydown", onKey);
    document.addEventListener("ssdl:added", close);       // they worked it out themselves
  }

  timer = setTimeout(show, forced ? 600 : 3500);
})();

/* Security: a list or form left in another tab, or restored by the Back button, is cleared */
window.addEventListener("storage", (e) => { if (e.key === CART_KEY) { cart = loadCart(); renderCart(); } });
window.addEventListener("pageshow", (e) => {
  if (e.persisted) { cart = loadCart(); if (!cart.length) clearBkForm(); renderCart(); }
});

/* =====================================================================
   CHOOSE YOUR TESTS (phones): search + "what do you need?" + popular + types, all in one sheet
   ===================================================================== */
const pickDlg = $("#pickDialog"), pk = { view: "home", i: -1, key: "" };
function isPhone() { return matchMedia("(max-width:768px)").matches; }
function openPicker(term) {
  pk.view = "home"; $("#pkQ").value = term ? String(term).slice(0, 60) : "";
  renderPicker(); setMenu(false); pkSync();
  if (!pickDlg.open) pickDlg.showModal();
  $("#pkBody").scrollTop = 0;
}
function pkRow(t) {
  const r = h("div", "pk-row"), d = h("div", "pk-name");
  d.append(btn(t.name, "link-btn", () => openDetail(t.id), "What is " + t.name + "? Read details"), h("span", "", t.desc));
  r.append(d, addBtn(t.id, "btn btn-o rb")); return r;
}
function pkPkgRow(p, best) {
  const r = h("div", "pk-row pk-pkg"), d = h("div", "pk-name");
  d.append(h("b", "", (best ? "Best ready group: " : "") + p.name), h("span", "", p.desc + " Includes " + p.tests.length + " tests."));
  r.append(d, addBtn(p.id, "btn btn-p rb")); return r;
}
function pkGo(view, i, key) { pk.view = view; pk.i = i; pk.key = key; renderPicker(); $("#pkBody").scrollTop = 0; }
function renderPicker() {
  const body = $("#pkBody"), q = $("#pkQ").value.trim().toLowerCase();
  body.replaceChildren();
  const back = (label) => { const b = btn("‹ " + label, "link-btn pk-back", () => { $("#pkQ").value = ""; pkGo("home"); }); body.append(b); };
  if (q) {
    const list = searchTests(q);
    body.append(h("p", "pk-h", list.length ? list.length + (list.length === 1 ? " test found" : " tests found") : "No test found"));
    if (!list.length) body.append(h("p", "pk-empty", "Try a shorter word, like sugar or thyroid. Or call the lab on 8217654091."));
    list.slice(0, 40).forEach((t) => body.append(pkRow(t)));
    if (list.length > 40) body.append(h("p", "small", "Type more letters to narrow the list."));
  } else if (pk.view === "need") {
    const n = NEEDS[pk.i]; back("All needs");
    body.append(h("h3", "pk-t", n.e + " " + n.t), h("p", "pk-why", n.why));
    [n.pkg].concat(n.more || []).filter(Boolean).forEach((name, k) => { const p = PACKAGES.find((x) => x.name === name); if (p) body.append(pkPkgRow(p, k === 0)); });
    const tests = n.tests.map((x) => TEST_MAP.get(slug(x))).filter(Boolean);
    if (tests.length) body.append(h("p", "pk-h", n.pkg ? "Or pick single tests" : "Tests usually done for this"));
    tests.forEach((t) => body.append(pkRow(t)));
    body.append(h("p", "small", "These are common tests, not a diagnosis. Your doctor decides what you need."));
  } else if (pk.view === "cat") {
    const ci = CAT_INFO[pk.key] || { e: "", plain: CATS[pk.key], what: "" }; back("All types");
    { const t3 = h("h3", "pk-t", " " + ci.plain); t3.prepend(catIcon(pk.key, "pk-ic")); body.append(t3, h("p", "pk-why", ci.what)); }
    TESTS.filter((t) => t.catKey === pk.key).forEach((t) => body.append(pkRow(t)));
  } else {
    body.append(h("p", "pk-h", "Popular tests"));
    POPULAR_TEST_IDS.map((id) => TEST_MAP.get(id)).filter(Boolean).forEach((t) => body.append(pkRow(t)));
    body.append(h("p", "pk-h", "Or browse by type"));
    const cl = h("div", "pk-cats");
    Object.keys(CATS).forEach((k) => {
      const ci = CAT_INFO[k] || { e: "", plain: CATS[k] }, b = h("button", "pk-cat"); b.type = "button";
      b.append(catIcon(k, "pk-ico"), h("b", "", ci.plain), h("em", "", TESTS.filter((t) => t.catKey === k).length + " tests"));
      b.addEventListener("click", () => pkGo("cat", -1, k)); cl.append(b);
    });
    body.append(cl);
  }
  $$("[data-add]", body).forEach(syncBtn);
}
function pkSync() {
  const go = $("#pkGo"); if (!go) return;
  const n = cartCount();
  go.textContent = n ? "Continue to booking · " + n + (n === 1 ? " test" : " tests") + " →" : "Select a test to continue";
  go.setAttribute("aria-disabled", String(!n));
}
$("#pkQ").addEventListener("input", renderPicker);
$("#pkQ").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
$("#pkClose").addEventListener("click", () => pickDlg.close());
pickDlg.addEventListener("click", (e) => { if (e.target === pickDlg) pickDlg.close(); });
$("#pkGo").addEventListener("click", () => { if (!cartCount()) { toast("Tap Add on a test first."); return; } pickDlg.close(); openCart(2); });
pkSync();

/* Phone Back button closes the open sheet (booking, test picker, details) instead of leaving the site */
(function backClosesSheets() {
  const dlgs = $$("dialog"); let pushed = false;
  const anyOpen = () => dlgs.some((d) => d.open);
  const sync = () => {
    if (anyOpen() && !pushed) { try { history.pushState({ modal: 1 }, ""); pushed = true; } catch (e) {} }
    else if (!anyOpen() && pushed) { pushed = false; if (history.state && history.state.modal) { try { history.back(); } catch (e) {} } }
  };
  let t;
  const later = () => { clearTimeout(t); t = setTimeout(sync, 80); };   // short wait so one sheet handing over to the next does not pop history
  dlgs.forEach((d) => new MutationObserver(later).observe(d, { attributes: true, attributeFilter: ["open"] }));
  window.addEventListener("popstate", () => { if (anyOpen()) { pushed = false; dlgs.forEach((d) => { if (d.open && d !== doneDlg) d.close(); else if (d.open) closeDone(); }); } });
})();
/* Offline / back online notice, so a booking is never attempted blind */
window.addEventListener("offline", () => toast("You are offline. Please check your internet before booking."));
window.addEventListener("online", () => { toast("Back online."); refreshSlots(true); });
