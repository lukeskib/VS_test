import { useMemo, useState } from "react";
import { TORMENTORS, type TormentorDefinition } from "../data/tormentors";
import { pickThresholdStory, scoreThresholdSelections } from "../data/thresholdStories";
import type { CalibrationContext } from "../lib/calibration-context";

type Props = {
  title: string;
  onComplete: (context: Omit<CalibrationContext, "completedAt">) => void;
  onUseFallback?: () => void;
};

function buildMirrorReflection(symbols: string[], tormentor: TormentorDefinition) {
  const symbolFragment = symbols.length > 0
    ? `You chose ${symbols.slice(0, 3).join(", ")} across the threshold.`
    : "You crossed the threshold honestly.";
  const legacy = tormentor.legacyName ? ` Legacy anchor: ${tormentor.legacyName}.` : "";
  return `${symbolFragment} The mirror sees ${tormentor.name} as your leading friction pattern.${legacy}`;
}

function composeMirrorReply(seed: string, userMessage: string) {
  const trimmed = userMessage.trim();
  if (!trimmed) return "Name one sensation in your body and one action inside your control.";
  const compact = `${seed} Mirror response: ${trimmed.slice(0, 72)}. Return to breath, release jaw/shoulders, and choose one grounded next action now.`;
  const words = compact.split(/\s+/).slice(0, 45);
  return words.join(" ");
}

export function ThresholdCalibration({ title, onComplete, onUseFallback }: Props) {
  const [story, setStory] = useState(() => pickThresholdStory());
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [manualTormentor, setManualTormentor] = useState<number | null>(null);
  const [mirrorInput, setMirrorInput] = useState("");
  const [mirrorReply, setMirrorReply] = useState("");
  const [selectedSpark, setSelectedSpark] = useState<string>("");

  const beat = story.beats[selectedOptionIds.length];
  const isComplete = selectedOptionIds.length >= story.beats.length;
  const scoreResult = useMemo(() => scoreThresholdSelections(story, selectedOptionIds), [story, selectedOptionIds]);
  const selectedTormentor = useMemo(() => {
    if (manualTormentor == null) return scoreResult.topTormentor;
    return TORMENTORS.find((tormentor) => tormentor.number === manualTormentor) ?? scoreResult.topTormentor;
  }, [manualTormentor, scoreResult.topTormentor]);

  const selectedSymbols = story.beats.map((storyBeat, index) => {
    const optionId = selectedOptionIds[index];
    return storyBeat.options.find((item) => item.id === optionId)?.label;
  }).filter((value): value is string => Boolean(value));

  function chooseOption(optionId: string) {
    setSelectedOptionIds((current) => [...current, optionId]);
  }

  function restart() {
    setStory(pickThresholdStory());
    setSelectedOptionIds([]);
    setManualTormentor(null);
    setMirrorInput("");
    setMirrorReply("");
    setSelectedSpark("");
  }

  function completeCalibration() {
    onComplete({
      storyId: story.id,
      selectedSymbols,
      tormentorNumber: selectedTormentor.number,
      tormentorName: selectedTormentor.name,
      tormentorLegacyName: selectedTormentor.legacyName,
      mirrorSeed: selectedTormentor.mirrorSeed,
      creatorSpark: selectedSpark || undefined,
      mirrorReflection: mirrorReply || undefined,
    });
  }

  return (
    <section className="panel" aria-label="Threshold calibration flow">
      <h3>{title}</h3>
      <p className="status-message">{story.title}</p>
      {!isComplete && beat && (
        <>
          <p>Beat {selectedOptionIds.length + 1} of 3</p>
          <p>{beat.prompt}</p>
          <div className="threshold-options" role="group" aria-label={`Beat ${selectedOptionIds.length + 1} options`}>
            {beat.options.map((option) => (
              <button key={option.id} type="button" onClick={() => chooseOption(option.id)}>
                {option.label}
              </button>
            ))}
          </div>
          {onUseFallback && (
            <button type="button" onClick={onUseFallback}>
              Use manual fallback instead
            </button>
          )}
        </>
      )}

      {isComplete && (
        <>
          <h4>Mirror calibration</h4>
          <p>{buildMirrorReflection(selectedSymbols, selectedTormentor)}</p>
          <p className="status-message">
            Primary match: #{selectedTormentor.number} {selectedTormentor.name}
            {selectedTormentor.legacyName ? ` (legacy: ${selectedTormentor.legacyName})` : ""}
          </p>
          <details>
            <summary>Pick manually</summary>
            <div className="manual-pick-grid">
              {[...TORMENTORS].sort((left, right) => left.number - right.number).map((tormentor) => (
                <button
                  key={tormentor.id}
                  type="button"
                  className={manualTormentor === tormentor.number ? "is-selected" : undefined}
                  onClick={() => setManualTormentor(tormentor.number)}
                >
                  #{tormentor.number} {tormentor.name}
                </button>
              ))}
            </div>
          </details>
          <label>
            Guided mirror prompt
            <select value={mirrorInput} onChange={(event) => setMirrorInput(event.target.value)}>
              <option value="">Select a mirror prompt</option>
              <option value="Ground me in the body right now.">Ground me in the body right now.</option>
              <option value="Name one clean next action I can take.">Name one clean next action I can take.</option>
              <option value="Reflect the core pattern without judgment.">Reflect the core pattern without judgment.</option>
              <option value="Give me one sentence that restores agency.">Give me one sentence that restores agency.</option>
            </select>
          </label>
          <button type="button" disabled={!mirrorInput} onClick={() => setMirrorReply(composeMirrorReply(selectedTormentor.mirrorSeed, mirrorInput))}>
            Reflect
          </button>
          {mirrorReply && <p>{mirrorReply}</p>}
          <label>
            Guided creator spark
            <select value={selectedSpark} onChange={(event) => setSelectedSpark(event.target.value)}>
              <option value="">Select a creator spark</option>
              <option value="I will complete one grounded action within 30 minutes.">I will complete one grounded action within 30 minutes.</option>
              <option value="I will write one clear sentence of truth and act on it.">I will write one clear sentence of truth and act on it.</option>
              <option value="I will take one boundary-protecting action today.">I will take one boundary-protecting action today.</option>
              <option value="I will convert pressure into one meaningful output.">I will convert pressure into one meaningful output.</option>
            </select>
          </label>
          <div className="link-row">
            <button type="button" onClick={completeCalibration}>Use this calibration</button>
            <button type="button" onClick={restart}>Restart threshold</button>
          </div>
        </>
      )}
    </section>
  );
}
