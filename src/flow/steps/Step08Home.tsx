import { useCallback, useId, useState } from 'react'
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

function HowTo({ file, alt }: { file: string; alt: string }) {
  return <img className="howto-img" src={`${HOWTO}${file}`} alt={alt} width={360} height={240} loading="lazy" />
}

export function Step08Home({ onNext }: StepProps) {
  const { setup } = useSetup()
  const out = tryAssemble(setup)
  const [lookOpen, setLookOpen] = useState(false)
  const [picError, setPicError] = useState(false)
  const [iosPicture, setIosPicture] = useState<string | null>(null)
  const backupId = useId()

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

      <ol className="home-steps">
        <li className="home-step">
          <h3 className="home-step-title">Create the project</h3>
          <p>{`In ChatGPT, tap New project and name it ${name}. If it offers a color, pick the one closest to ${colorName(setup.look.color)}.`}</p>
          <HowTo file="create-project.png" alt="ChatGPT's New project screen with the name typed in" />
        </li>

        <li className="home-step">
          <h3 className="home-step-title">Paste the instructions</h3>
          <p>In the project, tap the ••• menu, then Edit instructions (on a computer it's Project settings). Paste, then tap Save.</p>
          <HowTo file="open-settings.png" alt="A ChatGPT project's ••• menu open, showing Edit instructions" />
          <HowTo file="paste-instructions.png" alt="The project's Instructions box with the copied instructions pasted in" />
          <CopyButton
            text={out.instructions}
            label="Copy instructions"
            className="btn btn-primary btn-big"
            onCopied={() => track({ name: 'instructions-copied' })}
          />
        </li>

        <li className="home-step">
          <h3 className="home-step-title">Say hi</h3>
          <p>Start a new chat inside the project and send this first message:</p>
          <p className="first-message">{out.firstUserMessage}</p>
          <HowTo file="say-hi.png" alt="A new chat inside the project with the first message typed in, ready to send" />
          <CopyButton text={out.firstUserMessage} label="Copy first message" className="btn btn-secondary" />
        </li>

        <li className="home-step">
          <h3 className="home-step-title">Keep your creature</h3>
          <p>{`ChatGPT can't show ${name}'s picture, so save it to your phone. Keep a copy of everything in your notes, too.`}</p>
          <div className="btn-stack">
            <button type="button" className="btn btn-secondary" onClick={() => void downloadPicture()}>Download picture</button>
            {picError && <p className="error-note" role="alert">{PICTURE_ERROR}</p>}
            <CopyButton text={buildBackup(setup, out)} label="Copy everything" className="btn btn-secondary" />
          </div>
        </li>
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
