import { useState, type ChangeEvent, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { useStore } from "../state/store";
import { ELEMENTS, STAT_RANGES } from "../domain/data";
import type { ElementKey, Monster } from "../domain/types";
import { rarityOf } from "../domain/engine";
import { HolographicCard } from "../components/HolographicCard";
import { PORTRAIT_REGISTRY, Portrait } from "../components/Portrait";
import { useMediaQuery } from "../hooks/useMediaQuery";

type MonsterForm = Omit<Monster, "id" | "element" | "lore"> & {
  element: ElementKey;
  lore: string;
};

const MAX_LOCAL_IMAGE_BYTES = 1_500_000;

const INPUT_STYLE: CSSProperties = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid var(--line-strong)",
  color: "var(--ink-0)",
  borderRadius: 8,
  padding: "10px 12px",
  fontFamily: "var(--body)",
  fontSize: 14,
  outline: "none",
  width: "100%",
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Não foi possível ler a imagem."));
    };
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(file);
  });
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="label" style={{ color: "var(--ink-1)" }}>
          {label}
        </span>
        {hint && <span style={{ fontSize: 11, color: "var(--ink-3)" }}>{hint}</span>}
      </div>
      {children}
    </label>
  );
}

function Slider({
  value,
  onChange,
  min,
  max,
  accent,
  compact,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  accent: string;
  compact: boolean;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: compact ? 8 : 12 }}>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(parseInt(e.target.value, 10))}
        style={{
          flex: 1,
          accentColor: accent,
          background: `linear-gradient(90deg, ${accent} 0%, ${accent} ${pct}%, rgba(255,255,255,0.1) ${pct}%, rgba(255,255,255,0.1) 100%)`,
          height: 6,
          borderRadius: 99,
          WebkitAppearance: "none",
          appearance: "none",
        }}
      />
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          const v = parseInt(e.target.value, 10);
          if (Number.isFinite(v)) onChange(Math.max(min, Math.min(max, v)));
        }}
        style={{
          ...INPUT_STYLE,
          width: compact ? 58 : 64,
          padding: "6px 8px",
          textAlign: "center",
          fontFamily: "var(--mono)",
          fontWeight: 700,
        }}
      />
    </div>
  );
}

function ElementPicker({ value, onChange, compact }: { value: ElementKey; onChange: (k: ElementKey) => void; compact: boolean }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${compact ? 2 : 3}, minmax(0, 1fr))`, gap: 6 }}>
      {(Object.keys(ELEMENTS) as ElementKey[]).map(key => {
        const meta = ELEMENTS[key];
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            style={{
              background: active ? `${meta.accent}22` : "rgba(0,0,0,0.25)",
              border: `1px solid ${active ? meta.accent : "var(--line-strong)"}`,
              color: active ? meta.accent : "var(--ink-1)",
              borderRadius: 8,
              padding: compact ? "8px 6px" : "8px 10px",
              fontFamily: "var(--heading)",
              fontSize: compact ? 11 : 12,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transition: "all .15s",
            }}
          >
            <span style={{ fontSize: 14 }}>{meta.glyph}</span> {meta.label}
          </button>
        );
      })}
    </div>
  );
}

function PortraitPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const builtIns = Object.keys(PORTRAIT_REGISTRY);
  const selected = value.startsWith("portrait:") ? value.slice("portrait:".length) : null;
  const uploaded = value.startsWith("data:image/");
  const [error, setError] = useState("");

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    setError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Selecione um arquivo de imagem.");
      return;
    }
    if (file.size > MAX_LOCAL_IMAGE_BYTES) {
      setError("A imagem precisa ter até 1.5 MB para caber bem no localStorage.");
      return;
    }

    try {
      onChange(await fileToDataUrl(file));
    } catch {
      setError("Não foi possível carregar essa imagem.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label
        style={{
          minHeight: 116,
          borderRadius: 12,
          border: `1px ${uploaded ? "solid var(--gold)" : "dashed var(--line-strong)"}`,
          background: uploaded ? "rgba(233,196,106,0.06)" : "rgba(0,0,0,0.22)",
          cursor: "pointer",
          display: "grid",
          gridTemplateColumns: uploaded ? "86px 1fr" : "1fr",
          alignItems: "center",
          gap: 14,
          padding: 12,
          transition: "border-color .15s, background .15s",
        }}
      >
        {uploaded && (
          <div
            style={{
              width: 86,
              height: 92,
              borderRadius: 10,
              overflow: "hidden",
              border: "1px solid var(--line-strong)",
              background: "#0a0612",
            }}
          >
            <img
              src={value}
              alt="Prévia da imagem selecionada"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        )}
        <div style={{ textAlign: uploaded ? "left" : "center" }}>
          <div
            style={{
              fontFamily: "var(--heading)",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              fontSize: 12,
              color: "var(--gold)",
            }}
          >
            {uploaded ? "Imagem selecionada" : "Selecionar imagem"}
          </div>
          <div style={{ marginTop: 6, fontSize: 12, lineHeight: 1.35, color: "var(--ink-2)" }}>
            {uploaded
              ? "Toque para trocar por outro arquivo local."
              : "Envie PNG, JPG ou WebP do seu dispositivo. A imagem será salva em base64 no navegador."}
          </div>
          <div style={{ marginTop: 8, fontSize: 10, color: "var(--ink-3)", fontFamily: "var(--mono)", letterSpacing: "0.08em" }}>
            LIMITE 1.5 MB
          </div>
        </div>
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/*" onChange={handleFileChange} style={{ display: "none" }} />
      </label>

      {error && (
        <div style={{ fontSize: 12, color: "var(--ember)", lineHeight: 1.35 }}>
          {error}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {builtIns.map(key => {
          const dummy: Monster = {
            id: "preview-" + key,
            name: key,
            element: "shadow",
            attack: 0,
            defense: 0,
            speed: 0,
            hp: 1,
            image_url: "portrait:" + key,
          };
          const active = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange("portrait:" + key)}
              title={key}
              style={{
                width: 52,
                height: 52,
                borderRadius: 10,
                border: `1px solid ${active ? "var(--gold)" : "var(--line-strong)"}`,
                padding: 2,
                overflow: "hidden",
                cursor: "pointer",
                background: "#0a0612",
                boxShadow: active ? "0 0 16px rgba(233,196,106,0.45)" : "none",
              }}
            >
              <div style={{ width: "100%", height: "100%", borderRadius: 8, overflow: "hidden" }}>
                <Portrait monster={dummy} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CreateScreen() {
  const isMobile = useMediaQuery("(max-width: 760px)");
  const addMonster = useStore(s => s.addMonster);
  const goToScreen = useStore(s => s.goToScreen);
  const R = STAT_RANGES;

  const [form, setForm] = useState<MonsterForm>({
    name: "",
    element: "trick" as ElementKey,
    attack: R.attack.default,
    defense: R.defense.default,
    speed: R.speed.default,
    hp: R.hp.default,
    image_url: "portrait:saci",
    lore: "",
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm(f => ({ ...f, [k]: v }));

  const previewMonster: Monster = {
    ...form,
    id: "preview",
    name: form.name.trim() || "Sem Nome",
  };
  const rarity = rarityOf(previewMonster);
  const valid = form.name.trim().length >= 2;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    addMonster({
      ...form,
      name: form.name.trim(),
      lore: form.lore.trim(),
    });
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "auto",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: isMobile ? "20px 16px 56px" : "40px 32px 80px",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          maxWidth: 980,
          display: "grid",
          gridTemplateColumns: isMobile ? "minmax(0, 1fr)" : "1fr 320px",
          gap: isMobile ? 28 : 36,
          animation: "pop-in .4s cubic-bezier(.2,.8,.2,1)",
        }}
      >
        <div>
          <button
            type="button"
            onClick={() => goToScreen("roster")}
            style={{
              background: "transparent",
              border: 0,
              cursor: "pointer",
              color: "var(--ink-2)",
              fontFamily: "var(--mono)",
              fontSize: 11,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              padding: 0,
              marginBottom: 14,
            }}
          >
            ← Voltar ao roster
          </button>
          <h1 style={{ fontFamily: "var(--display)", fontSize: isMobile ? 27 : 32, fontWeight: 900 }}>
            <span className="gold-text">Forjar Monstro</span>
          </h1>
          <p style={{ color: "var(--ink-2)", marginTop: 4, fontSize: isMobile ? 12 : 13 }}>
            Defina nome, atributos e elemento. A carta à direita atualiza em tempo real.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: isMobile ? 16 : 18, marginTop: isMobile ? 22 : 26 }}>
            <Field label="Nome" hint="2–28 caracteres">
              <input
                type="text"
                value={form.name}
                onChange={e => set("name", e.target.value.slice(0, 28))}
                placeholder="ex.: Boto-Cor-de-Rosa"
                style={INPUT_STYLE}
                autoFocus
              />
            </Field>

            <Field label="Elemento">
              <ElementPicker value={form.element} onChange={v => set("element", v)} compact={isMobile} />
            </Field>

            <div
              style={{
                padding: isMobile ? 14 : 16,
                borderRadius: 12,
                border: "1px solid var(--line)",
                background: "rgba(0,0,0,0.2)",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div className="label" style={{ color: "var(--gold)" }}>
                Atributos
              </div>
              <Field label="HP" hint={`${R.hp.min}–${R.hp.max}`}>
                <Slider value={form.hp} onChange={v => set("hp", v)} min={R.hp.min} max={R.hp.max} accent="#5fd49a" compact={isMobile} />
              </Field>
              <Field label="Ataque" hint={`${R.attack.min}–${R.attack.max}`}>
                <Slider value={form.attack} onChange={v => set("attack", v)} min={R.attack.min} max={R.attack.max} accent="#ff8b6e" compact={isMobile} />
              </Field>
              <Field label="Defesa" hint={`${R.defense.min}–${R.defense.max}`}>
                <Slider value={form.defense} onChange={v => set("defense", v)} min={R.defense.min} max={R.defense.max} accent="#7bd0ff" compact={isMobile} />
              </Field>
              <Field label="Velocidade" hint={`${R.speed.min}–${R.speed.max}`}>
                <Slider value={form.speed} onChange={v => set("speed", v)} min={R.speed.min} max={R.speed.max} accent="#cea3ff" compact={isMobile} />
              </Field>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: 8,
                  borderTop: "1px dashed var(--line)",
                  fontFamily: "var(--mono)",
                  fontSize: 11,
                  letterSpacing: "0.1em",
                }}
              >
                <span style={{ color: "var(--ink-2)" }}>PODER TOTAL</span>
                <span style={{ color: "var(--gold)", fontWeight: 700 }}>
                  {form.attack + form.defense + form.speed + form.hp} · {rarity.label.toUpperCase()}
                </span>
              </div>
            </div>

            <Field label="Imagem do monstro" hint="upload local ou retrato built-in">
              <PortraitPicker value={form.image_url} onChange={v => set("image_url", v)} />
            </Field>

            <Field label="Lore" hint="opcional · até 120 caracteres">
              <textarea
                value={form.lore}
                onChange={e => set("lore", e.target.value.slice(0, 120))}
                rows={2}
                placeholder="Conte uma lenda curta sobre esta criatura..."
                style={{ ...INPUT_STYLE, resize: "vertical", minHeight: 56, fontFamily: "var(--body)" }}
              />
            </Field>

            <div style={{ display: "flex", gap: 10, marginTop: 8, flexDirection: isMobile ? "column-reverse" : "row" }}>
              <button type="button" className="btn ghost" onClick={() => goToScreen("roster")}>
                Cancelar
              </button>
              <button type="submit" className="btn" disabled={!valid} style={{ flex: 1 }}>
                {valid ? "Adicionar ao Roster" : "Dê um nome ao monstro"}
              </button>
            </div>
          </div>
        </div>

        <div style={{ position: isMobile ? "static" : "sticky", top: 0, order: isMobile ? -1 : 0 }}>
          <div className="label" style={{ marginBottom: 12, textAlign: "center", color: "var(--gold)" }}>
            Pré-visualização da Carta
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <HolographicCard monster={previewMonster} size={isMobile ? "sm" : "md"} interactive={!isMobile} />
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 11,
              color: "var(--ink-3)",
              textAlign: "center",
              fontFamily: "var(--body)",
              textWrap: "pretty",
              maxWidth: 260,
              margin: "14px auto 0",
            }}
          >
            {isMobile ? "A carta atualiza em tempo real conforme você altera os dados." : "Passe o mouse para ver o efeito holográfico."}
          </div>
        </div>
      </form>
    </div>
  );
}
