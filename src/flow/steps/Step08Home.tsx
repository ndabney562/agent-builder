import { useCallback, useId, useState, type ReactNode } from 'react'
import { track } from '../../analytics/track'
import { colorName } from '../../character/colorName'
import { Creature } from '../../character/Creature'
import { CreatureBoundary } from '../../character/CreatureBoundary'
import { renderPng } from '../../character/exportPng'
import { cleanText } from '../../core/clean'
import { NAME_MAX } from '../../core/constants'
import { useSetup } from '../../state/SetupContext'
import { buildBackup } from '../../templates/summary'
import { CopyButton } from '../../ui/CopyButton'
import { PictureDialog } from '../../ui/PictureDialog'
import { pictureFileName } from '../../ui/picture'
import { isIOS } from '../../ui/platform'
import type { StepProps } from '../Flow'
import { nextLabel } from '../nextLabel'
import { tryAssemble } from '../../templates/assemble'
import { MissingPiece } from './MissingPiece'

const HOWTO = `${import.meta.env.BASE_URL}howto/`
const PICTURE_SIZE = 512
export const PRIVACY_NOTE =
  'Heads up: what you type into ChatGPT goes to OpenAI. To keep it out of training, turn off "Improve the model for everyone" in ChatGPT Settings → Data controls. Never share passwords or account numbers.'
const PICTURE_ERROR = "Couldn't make the picture this time. You can take a screenshot of your creature instead."

/** A cropped example screen; tapping it opens the full picture. */
function HowTo({ file, alt }: { file: string; alt: string }) {
  const src = `${HOWTO}${file}`
  return (
    <a className="howto-link" href={src} target="_blank" rel="noreferrer" aria-label={`${alt} (opens full size)`}>
      <img className="howto-img" src={src} alt={alt} width={360} height={240} loading="lazy" />
    </a>
  )
}

const TASKS = ['Create the project', 'Paste the instructions', 'Say hi', 'Keep your creature'] as const

/** One task open at a time, so the page stays short; "Show all steps" opens every one. */
function Task({ i, open, onToggle, onNext, children }: { i: number; open: boolean; onToggle: () => void; onNext?: () => void; children: ReactNode }) {
  const bodyId = useId()
  return (
    <li className={`home-step${open ? ' is-open' : ''}`}>
      <h3 className="home-step-title">
        <button type="button" className="home-step-toggle" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
          {TASKS[i]}
        </button>
      </h3>
      {open && (
        <div id={bodyId} className="home-step-body">
          {children}
          {onNext && <button type="button" className="btn-link home-step-next" onClick={onNext}>Next: {TASKS[i + 1]}</button>}
        </div>
      )}
    </li>
  )
}

export function Step08Home({ onNext }: StepProps) {
  const { setup } = useSetup()
  const out = tryAssemble(setup)
  const [lookOpen, setLookOpen] = useState(false)
  const [picError, setPicError] = useState(false)
  const [iosPicture, setIosPicture] = useState<string | null>(null)
  const backupId = useId()
  const [openTasks, setOpenTasks] = useState<ReadonlySet<number>>(() => new Set([0]))
  const allOpen = openTasks.size === TASKS.length
  const toggle = (i: number) => setOpenTasks((cur) => {
    const next = new Set(cur)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    return next
  })
  const goTo = (i: number) => setOpenTasks(new Set([i]))
  const task = (i: number) => ({ i, open: openTasks.has(i), onToggle: () => toggle(i), onNext: i < TASKS.length - 1 ? () => goTo(i + 1) : undefined })

  const closePicture = useCallback(() => {
    if (iosPicture) URL.revokeObjectURL(iosPicture)
    setIosPicture(null)
  }, [iosPicture])

  if (!out) return <MissingPiece />
  const name = cleanText(setup.name, NAME_MAX)

  const downloadPicture = async () => {
    setPicError(false)
    try {
      // The picture is always the Ready form (glow, badge, final pose). The saved stage is not changed.
      const svg = document.querySelector<SVGSVGElement>('.export-creature svg.creature')
      if (!svg) throw new Error('No creature on screen')
      const blob = await renderPng(svg, PICTURE_SIZE)
      const url = URL.createObjectURL(blob)
      if (isIOS(navigator)) {
        setIosPicture(url)
        return
      }
      const a = document.createElement('a')
      a.href = url
      a.download = pictureFileName(setup.name)
      document.body.appendChild(a)
      a.click()
      a.remove()
      // Give the browser time to start the download before letting go of the file.
      setTimeout(() => URL.revokeObjectURL(url), 30_000)
    } catch {
      setPicError(true)
    }
  }

  return (
    <section>
      <h2 className="step-title">Take {name} home</h2>
      <p className="step-lead">Four quick steps in ChatGPT. Keep this page open while you go.</p>
      <p className="privacy-note">{PRIVACY_NOTE}</p>

      <button type="button" className="btn-link home-all" onClick={() => setOpenTasks(allOpen ? new Set([0]) : new Set(TASKS.keys()))}>
        {allOpen ? 'Show one step at a time' : 'Show all steps'}
      </button>
      <ol className="home-steps">
        <Task {...task(0)}>
          <p>{`In ChatGPT, tap New project and name it ${name}. If it offers a color, pick the one closest to ${colorName(setup.look.color)}.`}</p>
          <HowTo file="create-project.png" alt="ChatGPT's New project screen with the name typed in" />
          <p className="howto-note">Example screens use a helper called Bob. Yours says {name}.</p>
        </Task>

        <Task {...task(1)}>
          <CopyButton
            text={out.instructions}
            label="Copy instructions"
            className="btn btn-primary btn-big"
            onCopied={() => track({ name: 'instructions-copied' })}
          />
          <p>In the project, tap the ••• menu, then Edit instructions (on a computer it's Project settings). Paste, then tap Save.</p>
          <HowTo file="open-settings.png" alt="A ChatGPT project's ••• menu open, showing Edit instructions" />
          <HowTo file="paste-instructions.png" alt="The project's Instructions box with the copied instructions pasted in" />
        </Task>

        <Task {...task(2)}>
          <p>Start a new chat inside the project and send this first message:</p>
          <p className="first-message">{out.firstUserMessage}</p>
          <CopyButton text={out.firstUserMessage} label="Copy first message" className="btn btn-secondary" />
          <HowTo file="say-hi.png" alt="A new chat inside the project with the first message typed in, ready to send" />
        </Task>

        <Task {...task(3)}>
          <p>{`ChatGPT can't show ${name}'s picture, so save it to your phone. Keep a copy of everything in your notes, too.`}</p>
          <div className="btn-stack">
            <button type="button" className="btn btn-secondary" onClick={() => void downloadPicture()}>Download picture</button>
            {picError && <p className="error-note" role="alert">{PICTURE_ERROR}</p>}
            <CopyButton text={buildBackup(setup, out)} label="Copy everything" className="btn btn-secondary" />
          </div>
        </Task>
      </ol>

      <div className="looks-different">
        <button
          type="button"
          className="btn-link"
          aria-expanded={lookOpen}
          aria-controls={backupId}
          onClick={() => {
            if (!lookOpen) track({ name: 'looks-different' })
            setLookOpen(!lookOpen)
          }}
        >
          Looks different?
        </button>
        {lookOpen && (
          <div id={backupId} className="backup-path">
            <p>If you can't find projects, or your screens don't match, use this instead:</p>
            <p>Paste the same instructions into ChatGPT's custom instructions.</p>
            <p>On a phone: Settings → Customize ChatGPT → Custom instructions.</p>
            <p>On a computer: Settings → Personalization → turn on Enable customization → Custom instructions.</p>
            <p className="backup-note">Note: this applies to all your chats, not just one project.</p>
          </div>
        )}
      </div>

      <button type="button" className="btn btn-primary btn-next" onClick={onNext}>{nextLabel(8, setup.name)}</button>

      <div className="export-creature" hidden aria-hidden="true">
        <CreatureBoundary body={setup.body}>
          <Creature setup={setup} stage="ready" id="export-creature" />
        </CreatureBoundary>
      </div>

      {iosPicture && <PictureDialog src={iosPicture} alt={`${name}, your creature`} onClose={closePicture} />}
    </section>
  )
}
