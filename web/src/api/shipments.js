import { callApi, readRows, readObject } from "./client";

export async function saveShipment(shipment) {
  const data = await callApi("save-shipment", shipment, true);
  return readObject(data);
}

export async function listShipments() {
  const data = await callApi("list-shipments", {}, true);
  return readRows(data);
}

export async function addChecklistItem(item) {
  const data = await callApi("add-checklist-item", item, true);
  return readObject(data);
}

export async function getChecklist(shipmentId) {
  const data = await callApi("get-checklist", { shipment_id: shipmentId }, true);
  return readRows(data);
}

export async function toggleChecklistItem(itemId, done) {
  return callApi("toggle-checklist-item", { item_id: itemId, done }, true);
}
