export const services = [
  "General Enquiry",
  "Document Verification",
  "Fee Assistance",
];
export function token(category, sequence, now, priority = false) {
  if (!services.includes(category)) throw Error("Select a valid service.");
  if (typeof priority !== "boolean")
    throw Error("Priority must be on or off.");
  return {
    id: crypto.randomUUID(),
    number: "A" + String(sequence).padStart(3, "0"),
    category,
    priority,
    created: now,
    counter: null,
    status: "WAITING",
    start: null,
    end: null,
    call: null,
    run: 0,
  };
}
