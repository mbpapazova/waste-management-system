import { useState } from "react";
import { addContainerEvent } from "../api";

const eventLabel = {
  emptied: 'Почистен',
  fill_update: 'Запълване',
  maintenance: 'Поддръжка',
  moved: 'Преместен',
};

export default function EventSelector({ containerId, onDone }) {
  const [eventType, setEventType] = useState("");
  const [value, setValue] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const needsPercent = eventType === "fill_update";
  const needsLocation = eventType === "moved";
  const showNotes = !!eventType;

  const isValid =
    !!eventType &&
    (!needsPercent || (value !== "" && Number(value) >= 0 && Number(value) <= 100)) &&
    (!needsLocation || value.trim().length > 0);

  // Submit event
  async function submit() {
    if (!isValid || busy) return;
    try {
      setBusy(true);

      const finalValue =
        needsPercent
          ? Math.max(0, Math.min(100, Number(value)))
          : needsLocation
          ? value
          : null;

      await addContainerEvent(containerId, {
        event_type: eventType,
        value: finalValue,
        notes: notes || null,
      });

      setEventType("");
      setValue("");
      setNotes("");
      onDone && onDone();
    } catch (e) {
      alert("Грешка при запис на събитие: " + (e.message || ""));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <select
        value={eventType}
        onChange={(e) => {
          setEventType(e.target.value);
          setValue("");
        }}
      >
        <option value="">— Избери събитие —</option>
        <option value="emptied">{eventLabel.emptied}</option>
        <option value="fill_update">{eventLabel.fill_update}</option>
        <option value="maintenance">{eventLabel.maintenance}</option>
        <option value="moved">{eventLabel.moved}</option>
      </select>

      {needsPercent && (
        <input
          type="number"
          min="0"
          max="100"
          placeholder="%"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          style={{ width: 80 }}
        />
      )}

      {needsLocation && (
        <input
          type="text"
          placeholder="Ново местоположение / адрес"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          style={{ minWidth: 200 }}
        />
      )}

      {showNotes && (
        <input
          type="text"
          placeholder="Бележки (по избор)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={{ minWidth: 180, flex: 1 }}
        />
      )}

      <button onClick={submit} disabled={!isValid || busy}>OK</button>
    </div>
  );
}


