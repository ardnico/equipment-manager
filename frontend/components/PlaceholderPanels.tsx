"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import {
  getDeskUsageSummaries,
  getSlotContentBySlotId,
  type SelectedSlotDisplayInfo,
} from "@/lib/selectors";
import {
  createDefaultSlotContentDraft,
  createSlotContentDraft,
  deviceStatusOptions,
  monitorStatusOptions,
  slotContentKindOptions,
  type SlotContentDraft,
} from "@/lib/slot-content-editor";
import { getMonitorStatusLabel, getSlotContentKindLabel, getStatusLabel } from "@/lib/status";
import type {
  Desk,
  Device,
  DeviceStatus,
  Monitor,
  MonitorStatus,
  Reservation,
  Slot,
  SlotContent,
  SlotContentKind,
  TierId,
  Wiring,
} from "@/types/domain";

const tierOrder: TierId[] = ["upper", "middle", "lower"];

const tierLabels: Record<TierId, string> = {
  upper: "Upper tier",
  middle: "Middle tier",
  lower: "Lower tier",
};

const statusOrder: DeviceStatus[] = ["running", "reserved", "maintenance", "stopped"];

const dateTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  day: "2-digit",
  hour: "2-digit",
  hour12: false,
  minute: "2-digit",
  month: "2-digit",
  timeZone: "Asia/Tokyo",
});

interface DeskViewPlaceholderProps {
  slots: Slot[];
  slotContents: SlotContent[];
  devices: Device[];
  monitors: Monitor[];
}

export function DeskViewPlaceholder({
  slots,
  slotContents,
  devices,
  monitors,
}: DeskViewPlaceholderProps) {
  const deviceById = new Map(devices.map((device) => [device.id, device]));
  const monitorById = new Map(monitors.map((monitor) => [monitor.id, monitor]));

  return (
    <Panel title="3D Desk View" eyebrow="Visualization">
      <div className="desk-placeholder" aria-label="Three-tier desk placeholder">
        {tierOrder.map((tier) => {
          const tierSlots = slots
            .filter((slot) => slot.tier === tier)
            .sort((left, right) => left.index - right.index);

          return (
            <div className="tier-row" key={tier}>
              <div className="tier-name">{tierLabels[tier]}</div>
              <div className="slot-strip">
                {tierSlots.map((slot) => {
                  const content = getSlotContentBySlotId(slotContents, slot.id);
                  const device =
                    content.kind === "equipment" ? deviceById.get(content.deviceId) : null;
                  const monitor =
                    content.kind === "monitor" ? monitorById.get(content.monitorId) : null;
                  const statusClass =
                    content.kind === "equipment" && device
                      ? `status-${device.status}`
                      : `status-${content.kind}`;

                  return (
                    <div className={`slot-tile ${statusClass}`} key={slot.id}>
                      <span>{slot.label}</span>
                      <strong>{device?.name ?? monitor?.name ?? "Empty"}</strong>
                      <small>
                        {device
                          ? getStatusLabel(device.status)
                          : monitor
                            ? getMonitorStatusLabel(monitor.status)
                            : getSlotContentKindLabel(content.kind)}
                      </small>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

type EquipmentSlotContentDraft = Extract<SlotContentDraft, { kind: "equipment" }>;
type MonitorSlotContentDraft = Extract<SlotContentDraft, { kind: "monitor" }>;
type EquipmentTextField = Exclude<keyof Omit<EquipmentSlotContentDraft, "kind">, "status">;
type MonitorTextField = Exclude<keyof Omit<MonitorSlotContentDraft, "kind">, "status">;

interface DeviceDetailPanelProps {
  selection: SelectedSlotDisplayInfo | null;
}

export function DeviceDetailPanel({ selection }: DeviceDetailPanelProps) {
  return (
    <Panel title="Slot Detail" eyebrow="Selection">
      {selection ? <SelectedSlotDetails selection={selection} /> : <p className="panel-empty">No slot selected</p>}
    </Panel>
  );
}

interface SlotContentEditPanelProps {
  selection: SelectedSlotDisplayInfo | null;
  onSave: (selectedSlotId: string, draft: SlotContentDraft) => void;
}

export function SlotContentEditPanel({ selection, onSave }: SlotContentEditPanelProps) {
  return (
    <Panel title="Slot Content Edit" eyebrow="Mock State">
      {selection ? (
        <SlotContentEditForm key={selection.slot.id} onSave={onSave} selection={selection} />
      ) : (
        <p className="panel-empty">No slot selected</p>
      )}
    </Panel>
  );
}

function SlotContentEditForm({
  selection,
  onSave,
}: {
  selection: SelectedSlotDisplayInfo;
  onSave: (selectedSlotId: string, draft: SlotContentDraft) => void;
}) {
  const [draft, setDraft] = useState<SlotContentDraft>(() =>
    createSlotContentDraft(selection.content, selection.device, selection.monitor),
  );
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle");

  function handleKindChange(event: ChangeEvent<HTMLSelectElement>) {
    setDraft(createDefaultSlotContentDraft(event.currentTarget.value as SlotContentKind));
    setSaveState("idle");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selection) {
      return;
    }

    onSave(selection.slot.id, draft);
    setSaveState("saved");
  }

  return (
    <form className="slot-edit-form" onSubmit={handleSubmit}>
      <div className="slot-edit-context">
        <span>{selection.desk.name}</span>
        <strong>{selection.slot.label}</strong>
      </div>
      <label className="slot-edit-field">
        <span>Type</span>
        <select
          data-testid="slot-content-kind-select"
          onChange={handleKindChange}
          value={draft.kind}
        >
          {slotContentKindOptions.map((kind) => (
            <option key={kind} value={kind}>
              {getSlotContentKindLabel(kind)}
            </option>
          ))}
        </select>
      </label>
      {draft.kind === "equipment" ? (
        <EquipmentDraftFields
          draft={draft}
          onChange={(nextDraft) => {
            setDraft(nextDraft);
            setSaveState("idle");
          }}
        />
      ) : null}
      {draft.kind === "monitor" ? (
        <MonitorDraftFields
          draft={draft}
          onChange={(nextDraft) => {
            setDraft(nextDraft);
            setSaveState("idle");
          }}
        />
      ) : null}
      {draft.kind === "empty" ? <p className="panel-empty">Empty</p> : null}
      <div className="slot-edit-actions">
        <button className="primary-button" data-testid="slot-content-save" type="submit">
          Save
        </button>
        {saveState === "saved" ? <span className="slot-edit-saved">Saved</span> : null}
      </div>
    </form>
  );
}

interface DeskSummaryPanelProps {
  desks: Desk[];
  slots: Slot[];
  slotContents: SlotContent[];
  devices: Device[];
}

export function DeskSummaryPanel({ desks, slots, slotContents, devices }: DeskSummaryPanelProps) {
  const summaries = getDeskUsageSummaries(desks, slots, slotContents, devices);
  const totalSlots = summaries.reduce((sum, summary) => sum + summary.totalSlots, 0);
  const usedSlots = summaries.reduce((sum, summary) => sum + summary.usedSlots, 0);
  const emptySlots = summaries.reduce((sum, summary) => sum + summary.emptySlots, 0);
  const monitorSlots = summaries.reduce((sum, summary) => sum + summary.monitorSlots, 0);

  return (
    <Panel title="Desk Summary" eyebrow="Desks">
      <div className="summary-stack">
        <div className="summary-metrics" aria-label="Desk slot summary">
          <SummaryMetric label="Used" value={`${usedSlots}/${totalSlots}`} />
          <SummaryMetric label="Empty" value={String(emptySlots)} />
          <SummaryMetric label="Equipment" value={String(devices.length)} />
          <SummaryMetric label="Monitors" value={String(monitorSlots)} />
        </div>
        <div className="desk-summary-list" aria-label="Desk usage summary">
          {summaries.map((summary) => (
            <div className="desk-summary-row" key={summary.desk.id}>
              <div>
                <strong>{summary.desk.name}</strong>
                <span>
                  {summary.usedSlots}/{summary.totalSlots} used
                </span>
              </div>
              <small>
                Eq {summary.equipmentSlots} / Mon {summary.monitorSlots} / Empty{" "}
                {summary.emptySlots}
              </small>
            </div>
          ))}
        </div>
        <div className="status-summary" aria-label="Equipment status summary">
          {statusOrder.map((status) => (
            <div className={`status-summary-item status-${status}`} key={status}>
              <span>{getStatusLabel(status)}</span>
              <strong>{devices.filter((device) => device.status === status).length}</strong>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

interface ReservationPanelProps {
  selection: SelectedSlotDisplayInfo | null;
  device: Device | null;
  reservations: Reservation[];
}

export function ReservationPanel({ selection, device, reservations }: ReservationPanelProps) {
  const sortedReservations = [...reservations].sort(
    (left, right) => Date.parse(left.startAt) - Date.parse(right.startAt),
  );

  return (
    <Panel title="Reservation" eyebrow="Schedule">
      {device ? (
        sortedReservations.length > 0 ? (
          <ol className="reservation-list">
            {sortedReservations.map((reservation) => (
              <li className="reservation-item" key={reservation.id}>
                <div className="reservation-time">
                  <span>{formatDateTime(reservation.startAt)}</span>
                  <span>{formatDateTime(reservation.endAt)}</span>
                </div>
                <div className="reservation-detail">
                  <strong>{reservation.purpose}</strong>
                  <span>{reservation.user}</span>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="panel-empty">{device.name} has no reservations</p>
        )
      ) : (
        <p className="panel-empty">
          {selection ? `${selection.title} has no equipment reservations` : "No slot selected"}
        </p>
      )}
    </Panel>
  );
}

interface WiringPanelProps {
  selection: SelectedSlotDisplayInfo | null;
  device: Device | null;
  wirings: Wiring[];
}

export function WiringPanel({ selection, device, wirings }: WiringPanelProps) {
  return (
    <Panel title="Wiring" eyebrow="Connections">
      {device ? (
        wirings.length > 0 ? (
          <ul className="wiring-list">
            {wirings.map((wiring) => (
              <li className="wiring-item" key={wiring.id}>
                <div>
                  <span className="wiring-kind">{wiring.kind}</span>
                  <strong>{wiring.portName}</strong>
                </div>
                <div className="wiring-target">
                  <span>{wiring.targetName}</span>
                  <small>{wiring.targetPort}</small>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="panel-empty">{device.name} has no wiring records</p>
        )
      ) : (
        <p className="panel-empty">
          {selection ? `${selection.title} has no equipment wiring` : "No slot selected"}
        </p>
      )}
    </Panel>
  );
}

function SelectedSlotDetails({ selection }: { selection: SelectedSlotDisplayInfo }) {
  const { content, desk, device, monitor, slot } = selection;

  if (content.kind === "equipment" && device) {
    return (
      <dl className="detail-list">
        <InfoRow label="Desk" value={desk.name} />
        <InfoRow label="Slot" value={slot.label} />
        <InfoRow label="Content" value={getSlotContentKindLabel(content.kind)} />
        <InfoRow label="Equipment" value={device.name} />
        <InfoRow label="Model" value={device.model} />
        <InfoRow label="Status" value={getStatusLabel(device.status)} />
        <InfoRow label="Owner" value={device.owner} />
        <InfoRow label="Purpose" value={device.purpose} />
        <InfoRow label="OS/FW" value={device.osFw} />
        <InfoRow label="IP address" value={device.ipAddress} />
        <InfoRow label="Installed at" value={device.installedAt} />
        <InfoRow label="Maintenance until" value={device.maintenanceUntil} />
        <InfoRow label="Memo" value={device.memo} />
      </dl>
    );
  }

  if (content.kind === "monitor" && monitor) {
    return (
      <dl className="detail-list">
        <InfoRow label="Desk" value={desk.name} />
        <InfoRow label="Slot" value={slot.label} />
        <InfoRow label="Content" value={getSlotContentKindLabel(content.kind)} />
        <InfoRow label="Monitor" value={monitor.name} />
        <InfoRow label="Model" value={monitor.model} />
        <InfoRow label="Status" value={getMonitorStatusLabel(monitor.status)} />
        <InfoRow label="Input source" value={monitor.inputSource} />
        <InfoRow label="Owner" value={monitor.owner} />
        <InfoRow label="Purpose" value={monitor.purpose} />
        <InfoRow label="Installed at" value={monitor.installedAt} />
        <InfoRow label="Memo" value={monitor.memo} />
      </dl>
    );
  }

  return (
    <dl className="detail-list">
      <InfoRow label="Desk" value={desk.name} />
      <InfoRow label="Slot" value={slot.label} />
      <InfoRow label="Content" value={getSlotContentKindLabel("empty")} />
      <InfoRow label="Tier" value={tierLabels[slot.tier]} />
      <InfoRow label="Index" value={slot.index} />
      <InfoRow label="Editable later" value="Ready for future slot assignment settings" />
    </dl>
  );
}

function EquipmentDraftFields({
  draft,
  onChange,
}: {
  draft: EquipmentSlotContentDraft;
  onChange: (draft: EquipmentSlotContentDraft) => void;
}) {
  function updateField(field: EquipmentTextField, value: string) {
    onChange({ ...draft, [field]: value });
  }

  function updateStatus(status: DeviceStatus) {
    onChange({ ...draft, status });
  }

  return (
    <div className="slot-edit-fields">
      <TextField
        label="Name"
        onChange={(value) => updateField("name", value)}
        required
        testId="slot-content-name-input"
        value={draft.name}
      />
      <TextField
        label="Model"
        onChange={(value) => updateField("model", value)}
        value={draft.model}
      />
      <label className="slot-edit-field">
        <span>Status</span>
        <select
          data-testid="slot-content-status-select"
          onChange={(event) => updateStatus(event.currentTarget.value as DeviceStatus)}
          value={draft.status}
        >
          {deviceStatusOptions.map((status) => (
            <option key={status} value={status}>
              {getStatusLabel(status)}
            </option>
          ))}
        </select>
      </label>
      <TextField
        label="Owner"
        onChange={(value) => updateField("owner", value)}
        value={draft.owner}
      />
      <TextField
        label="Purpose"
        onChange={(value) => updateField("purpose", value)}
        value={draft.purpose}
      />
      <TextField
        label="OS/FW"
        onChange={(value) => updateField("osFw", value)}
        value={draft.osFw}
      />
      <TextField
        label="IP address"
        onChange={(value) => updateField("ipAddress", value)}
        value={draft.ipAddress}
      />
      <TextAreaField
        label="Memo"
        onChange={(value) => updateField("memo", value)}
        value={draft.memo}
      />
    </div>
  );
}

function MonitorDraftFields({
  draft,
  onChange,
}: {
  draft: MonitorSlotContentDraft;
  onChange: (draft: MonitorSlotContentDraft) => void;
}) {
  function updateField(field: MonitorTextField, value: string) {
    onChange({ ...draft, [field]: value });
  }

  function updateStatus(status: MonitorStatus) {
    onChange({ ...draft, status });
  }

  return (
    <div className="slot-edit-fields">
      <TextField
        label="Name"
        onChange={(value) => updateField("name", value)}
        required
        testId="slot-content-name-input"
        value={draft.name}
      />
      <TextField
        label="Model"
        onChange={(value) => updateField("model", value)}
        value={draft.model}
      />
      <label className="slot-edit-field">
        <span>Status</span>
        <select
          data-testid="slot-content-status-select"
          onChange={(event) => updateStatus(event.currentTarget.value as MonitorStatus)}
          value={draft.status}
        >
          {monitorStatusOptions.map((status) => (
            <option key={status} value={status}>
              {getMonitorStatusLabel(status)}
            </option>
          ))}
        </select>
      </label>
      <TextField
        label="Owner"
        onChange={(value) => updateField("owner", value)}
        value={draft.owner}
      />
      <TextField
        label="Input source"
        onChange={(value) => updateField("inputSource", value)}
        value={draft.inputSource}
      />
      <TextAreaField
        label="Memo"
        onChange={(value) => updateField("memo", value)}
        value={draft.memo}
      />
    </div>
  );
}

function Panel({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <article className="panel">
      <div className="panel-heading">
        <p>{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <div className="panel-body">{children}</div>
    </article>
  );
}

function TextField({
  label,
  onChange,
  required = false,
  testId,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  required?: boolean;
  testId?: string;
  value: string;
}) {
  return (
    <label className="slot-edit-field">
      <span>{label}</span>
      <input
        data-testid={testId}
        onChange={(event) => onChange(event.currentTarget.value)}
        required={required}
        type="text"
        value={value}
      />
    </label>
  );
}

function TextAreaField({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label className="slot-edit-field">
      <span>{label}</span>
      <textarea onChange={(event) => onChange(event.currentTarget.value)} value={value} />
    </label>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  const displayValue = value === null || value === undefined || value === "" ? "-" : String(value);

  return (
    <div>
      <dt>{label}</dt>
      <dd>{displayValue}</dd>
    </div>
  );
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="summary-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}
