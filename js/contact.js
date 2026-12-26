/* The enquiry form. Web3Forms emails each enquiry, so there is no back end.
   If sending fails, the visitor can email the same message instead. */
{
const $ = id => document.getElementById(id);
const form = $("form"), status = $("status"), send = $("send");
form.noValidate = true;

/* contact.html?package=fix picks that package in the list */
const choose = key => {
  const option = [...$("f-pack").options].find(o => o.dataset.key === key);
  if (option) $("f-pack").value = option.value;
};
choose(new URLSearchParams(location.search).get("package"));

const check = (id, message) => {
  $("e-" + id).textContent = message;
  $("f-" + id).setAttribute("aria-invalid", message ? "true" : "false");
  return !message;
};
const value = id => $("f-" + id).value.trim();
const valid = () => {
  const ok = [
    check("name", value("name") ? "" : "Enter your name."),
    check("email", /^\S+@\S+\.\S+$/.test(value("email")) ? "" : "Enter an email address, like name@company.com."),
    check("msg", value("msg") ? "" : "Tell us in a line or two what to look at.")
  ];
  if (ok.includes(false)) form.querySelector("[aria-invalid=true]").focus();
  return !ok.includes(false);
};

const failed = why => {
  const to = form.dataset.email;
  const body = `Name: ${value("name")}\nEmail: ${value("email")}\nSite: ${value("link") || "not given"}\nPackage: ${value("pack")}\n\n${value("msg")}`;
  const text = document.createElement("pre"), acts = document.createElement("div"), mail = document.createElement("a"), copy = document.createElement("button");
  text.textContent = body;
  mail.className = copy.className = "btn line";
  mail.href = "mailto:" + to + "?subject=" + encodeURIComponent("Website enquiry: " + value("pack")) + "&body=" + encodeURIComponent(body);
  mail.textContent = "Open in your email app";
  copy.type = "button";
  copy.textContent = "Copy message";
  copy.onclick = () => navigator.clipboard.writeText(body).then(() => { copy.textContent = "Copied"; }, () => getSelection().selectAllChildren(text));
  acts.className = "acts";
  acts.append(mail, copy);
  status.replaceChildren(why + " " + to + ".", acts, text);
};

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (send.disabled) return;
  status.textContent = "";
  if (!valid()) return;
  const sent = () => {
    form.reset();
    status.textContent = "Enquiry sent. We'll reply by email.";
  };
  if (value("trap")) return sent(); // Only a bot fills in the hidden box
  if (!window.FORM_KEY) return failed("Your message is ready. Please email it to");
  const { leave_empty, ...fields } = Object.fromEntries(new FormData(form));
  const body = JSON.stringify({ ...fields, access_key: window.FORM_KEY.trim(), from_name: "Faultmark website", subject: "New Faultmark enquiry: " + value("pack") });
  send.disabled = true;
  send.textContent = "Sending";
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
  try {
    const res = await fetch(form.action, { method: "POST", body, headers: { "Content-Type": "application/json", Accept: "application/json" }, signal: stop.signal });
    const out = await res.json();
    if (!res.ok || String(out.success) !== "true") throw new Error(out.message);
    sent();
  } catch { failed("We couldn't confirm that your enquiry was sent. Your text is still here. You can try again, or email it to"); }
  clearTimeout(timer);
  send.disabled = false;
  send.textContent = "Send enquiry";
});
}
