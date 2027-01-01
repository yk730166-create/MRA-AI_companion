<div align="center">
  <a href="https://yk730166-create.github.io/MRA-AI_companion/"><img src="guide_media/company/hello.webp?v=platform3" width="520" alt="Miku, Agnes and Rin on platform 3 by the sea"></a>
  <h1>MRA</h1>
  <p>Miku, Rin and Agnes on your Windows desktop.</p>
  <p>
    <strong><a href="https://github.com/yk730166-create/MRA-AI_companion/releases/latest/download/AgnesTachyonSetup.exe">Download for Windows</a></strong>
    &nbsp; · &nbsp; <a href="https://yk730166-create.github.io/MRA-AI_companion/">Field guide</a>
    &nbsp; · &nbsp; <a href="RELEASE_NOTES.md">What changed</a>
  </p>
</div>

I started this because I wanted Agnes on my desktop while I played. Then Miku and Rin moved in. Now I have three people sitting on my taskbar and somehow I’m the one who has to find the missing cookie.

**[Try them in your browser](https://yk730166-create.github.io/MRA-AI_companion/)** before downloading. Tap Miku for a garage band, Rin for a sparring match or Agnes for a slightly questionable experiment. **Dance** plays a 32-second preview. Use **+ Song** if you want to hear your own track with it. The file stays in your browser.

**[7.1.4 · Ask us what we can do](https://github.com/yk730166-create/MRA-AI_companion/releases/tag/v7.1.4)** · Windows 10 (1809+, including LTSC 2019 and later) or Windows 11 · 64-bit

**On 7.1.3?** Use **Check for updates** in the tray. The download is about 15 MB and only replaces `MRA.exe`.

**On 7.1.2?** Quit MRA from the tray and run [MRA-Update.exe (15 MB)](https://github.com/yk730166-create/MRA-AI_companion/releases/download/v7.1.3/MRA-Update.exe) once. The old updater still looks for our previous repository name. This reconnects it and renames `Agnes.exe` to `MRA.exe` without downloading the characters again. Then check for updates from the tray.

## First five minutes

1. For a new install, an older version or a repair, run **AgnesTachyonSetup.exe**. MRA reads `update-manifest.json` itself.
2. Choose **Agnes, Miku, Rin** or a mix. Open **Intelligence**, pick an AI and run **Check my setup**. You can start with text and set up voice later.
3. **Middle-click any character** outside a game. Type a message and press <kbd>Enter</kbd>. Pick a name to switch speakers in the same conversation. Only the person you pick answers. Middle-click them again to close chat.

**Coming from 6.x?** Quit the old copy first. Version 7 installs alongside it. Use **Import previous settings**, review the draft, then **Save changes**. Use **Import key** for each service and **Notebook** for old notes.

## Three notebooks, one chat

Turn on **Notebook → Remember after I quit** and save, then tell Rin **“Remember that I play bass.”** Change AI services, then ask Rin **“What do you remember about me?”** It’s still her notebook. Miku and Agnes don’t get copies of her notes.

- Recent chat stays available while the app is open, even if you change models. **Intelligence → Recent messages** controls how much goes into the next request. Zero leaves chat history out.
- Open a character’s **Notebook** tab to review or remove their saved notes and exchanges. Turn off remembering to keep future chat in this session only.
- **Follow the group conversation** lets the others use new exchanges for this session. It doesn’t copy their notebooks. Anything said in a shared exchange can be seen by the others.

Notebook files are protected by Windows. When you use a cloud model, relevant context goes to the service you choose. Exports are readable files.

## A few things to try

| Try | How it works |
| :--- | :--- |
| Follow along | Click a character to follow your cursor. Move farther away to make them run. Click again to stop. Drag to move them instead. |
| A sketch | Ask **“Draw a little cat.”** Watch in chat, say “faster” or “finish it now”, then save a PNG in **Studio**. Sketches need a connected AI. |
| A rewrite | Paste the draft and ask **“Can you make this friendlier without making it longer?”** |
| Voice chat | Pick a talk key in **Voice & sound**. Hold it while speaking and release to send. |
| A snack | Open **Characters**, pick a companion and choose **Snack**. |
| Games | Choose specific games or allow all recognized games with exceptions. Set a limit for picture reviews. You can leave screen access off for ordinary chat. |
| A group dance | In **Characters**, pick a lead, select **Add music** and **Save changes**. Try **“Pass the solo”**. One local song plays for the group. |
| An offline game | Try **Charades**, **Play catch** or **Direct a scene**. No key needed. |
| Music reactions | Optional listening runs on your PC. They can nod or clap without playing a track. Your speaker audio isn't uploaded. |

<details>
<summary><strong>Which keys do I need?</strong></summary>

You don't need every service. Start with the row that matches what you want to do.

| Feature | What to set up |
| :--- | :--- |
| Text chat | A key for your chosen AI, or a loaded model in **Ollama** or **LM Studio**. |
| Talk key | A microphone and a supported speech-to-text service. A local chat model alone doesn't transcribe your voice. |
| Spoken replies | Your own **Fish Audio** key. Optional free test tier, subject to fair-use limits. Each singer has a separate voice. |
| Questions about the screen | Enable **Awareness → One-window questions**. Pick a model that accepts images in **Intelligence → Vision model**, then save. Ask “What do you see?” to preview the window. |

For local chat, start the server, load a model and choose **Check my setup** in Intelligence. If the server needs a token, enter it in the key field.

The [guided setup](https://yk730166-create.github.io/MRA-AI_companion/#setup) walks through the key fields. Provider limits and costs can change. Check the provider's own dashboard for billing.

</details>

<details>
<summary><strong>What leaves my PC?</strong></summary>

- Keys saved in the app are stored in Windows Credential Manager. Don't paste them into chat or a report.
- When you use a cloud service, it receives the input it needs: your message, a voice recording for transcription, reply text for speech, or a picture for vision. Screen awareness is off until you enable it.
- Local music detection is separate from the microphone. The usage monitor tracks requests and lets you limit automatic picture reviews.
- [Ask Agnes in the guide](https://yk730166-create.github.io/MRA-AI_companion/#ask-agnes) has 36 original voice recordings and updated written answers. It doesn't need your AI key.

Read the [privacy guide](https://yk730166-create.github.io/MRA-AI_companion/#privacy) before turning on screen access.

</details>

## Two songs to try

Turn on music reactions and play one of these in your browser. I’d start with Miku, then switch to Rin if you want something faster.

- [Miku](https://youtu.be/_-2dIuV34cs) by **Anamanaguchi**, featuring Hatsune Miku
- [Lost One’s Weeping](https://youtu.be/8oBV3jPTW4s) by **Neru**, featuring Kagamine Rin

These are listening recommendations. Neither recording comes with MRA. You can play your own music too.

## Something broke?

Start with **Check my setup** or [search the fixes](https://yk730166-create.github.io/MRA-AI_companion/#support). If an old copy won't start because of a `QtCore` error, run the latest installer again. You don't need to download a DLL separately.

If you're still stuck, [send me a bug report](https://yk730166-create.github.io/MRA-AI_companion/contact.html?kind=bug) or [leave feedback](https://yk730166-create.github.io/MRA-AI_companion/contact.html?kind=feedback). Choose the category, type your message and press **Send**. It goes to my private inbox without a GitHub account. Tell me **what you clicked, what you expected, and what happened instead**. The app version and the last error line help too. Leave out keys, private messages and anything personal.

---

**About this repo** · I keep the Windows builds in [Releases](https://github.com/yk730166-create/MRA-AI_companion/releases). This repo hosts the guide, its playback files, the release history and credits. The desktop source and owner tools are private.

An unofficial, non-commercial fan app by **y4x5lol**. Agnes Tachyon and Umamusume belong to Cygames and their respective rightsholders. The original desktop character pack is by [Kritzkingvoid](https://github.com/Kritzkingvoid/Desktop_Gremlin). Hatsune Miku and Kagamine Rin belong to Crypton Future Media, INC. The voices are community models, not official performances.

Miku and Rin in 7.1.2 use [Substance Miku](https://sketchfab.com/3d-models/substance-miku-c82070799db14f2088691e6cd0195001) by [keiichiisozaki](https://sketchfab.com/keiichiisozaki) and [Default Rin](https://sketchfab.com/3d-models/default-rin-8fa40bb334b84d0d9e35c0ab48f3be5d) by [Project World](https://sketchfab.com/oscar3dmodel) (雨宮レン in the source file). Both models are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). I adapted their poses, rigs, expressions, lighting and movement for the desktop and composed the icon, installer artwork and guide performances with Agnes. Neither artist endorses MRA. Earlier 7.x builds used models by cham ([Piapro](https://piapro.jp/license/pcl)).

[Project license](PROJECT_LICENSE.txt) · [Credits and notices](THIRD_PARTY_NOTICES.md) · [Asset notes](RIGHTS_AUDIT.md)
