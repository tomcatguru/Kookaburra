const translations = {
  title: {
    en: "Draft Privacy Policy — KookaburraMe",
    ja: "プライバシーポリシー（草案）— KookaburraMe"
  },
  description: {
    en: "Learn how KookaburraMe handles recordings and transcripts on your Mac, what it shares with connected services, how to delete data, and where to ask about privacy.",
    ja: "Mac用KookaburraMeでの録音や文字起こしの取り扱い、外部サービスとの連携、データの削除方法、個人情報に関するお問い合わせ先をご確認いただけます。"
  },
  navigation: {
    en: "Product navigation",
    ja: "製品メニュー"
  },
  macGuide: {
    en: "Mac app guide",
    ja: "Macアプリの使い方"
  },
  status: {
    en: "KookaburraMe for Mac · Draft · Effective date pending",
    ja: "Mac用KookaburraMe · 草案 · 施行日未定"
  },
  heading: {
    en: "Privacy Policy",
    ja: "プライバシーポリシー"
  },
  motto: {
    en: "Record on your Mac. Analyze on your Mac. Keep it on your Mac.",
    ja: "録音も、分析も、保存も、自分のMacで。"
  },
  intro: {
    en: "KookaburraMe is a Mac app for recording and transcription. You can use it without signing up. This policy explains how the app, provided by <span lang=\"ko\">이강희</span>, handles your information and where you can manage and delete it.",
    ja: "KookaburraMeは、会員登録なしで使えるMac用の録音・文字起こしアプリです。このポリシーでは、<span lang=\"ko\">이강희</span>が提供するKookaburraMeで取り扱う情報とその利用方法、利用者が情報を管理・削除する方法について説明します。"
  },
  tocLabel: {
    en: "Privacy policy contents",
    ja: "プライバシーポリシーの目次"
  },
  contents: {
    en: "Contents",
    ja: "目次"
  },
  policyLabel: {
    en: "Privacy policy text",
    ja: "プライバシーポリシー本文"
  },
  principles: {
    en: "Our privacy principles",
    ja: "個人情報保護の基本方針"
  },
  onDevice: {
    en: "Information processed on your Mac",
    ja: "Macで処理する情報"
  },
  access: {
    en: "Permissions and what appears on your Mac",
    ja: "アクセス権とMacに表示される情報"
  },
  services: {
    en: "Internet access and external services",
    ja: "インターネット接続と外部サービス"
  },
  deletion: {
    en: "Data retention and deletion",
    ja: "データの保管期間と削除方法"
  },
  contact: {
    en: "Support and privacy requests",
    ja: "サポートと個人情報に関するお問い合わせ"
  },
  changes: {
    en: "Changes to this policy",
    ja: "ポリシーの変更"
  },
  home: {
    en: "KookaburraMe home",
    ja: "KookaburraMeホーム"
  },
  top: {
    en: "Back to top ↑",
    ja: "トップへ ↑"
  },
  account: {
    en: "You can record and transcribe without a KookaburraMe account.",
    ja: "KookaburraMeのアカウントを作成せずに録音や文字起こしができます。"
  },
  collection: {
    en: "The operator does not collect or store your recordings or transcripts on the developer’s servers.",
    ja: "運営者は、録音や文字起こしの内容を開発者のサーバーに収集・保存しません。"
  },
  training: {
    en: "The operator does not use your data, including recordings, transcripts, or summaries, to train AI models.",
    ja: "運営者は、録音、文字起こし、要約を含む利用者のデータをAIモデルの学習に使用しません。"
  },
  tracking: {
    en: "The app contains no SDKs for advertising or tracking user behavior.",
    ja: "広告配信や利用者の行動追跡を目的とするSDKをアプリに組み込みません。"
  },
  sharing: {
    en: "You choose what to send and where to send it. You can turn automatic syncing on or off.",
    ja: "外部に送るデータと送信先は利用者が選べます。自動連携はいつでもオン・オフを切り替えられます。"
  },
  control: {
    en: "You can manage and delete items in your library directly on your Mac.",
    ja: "利用者は自分のMacでライブラリのデータを管理・削除できます。"
  },
  processing: {
    en: "KookaburraMe records audio, transcribes speech, distinguishes speakers, generates AI summaries, and runs semantic searches on your Mac. Once you install the required models, you can use these features offline.",
    ja: "KookaburraMeは、録音、文字起こし、話者の区別、AI要約、意味検索を利用者のMac上で行います。必要なモデルをインストールした後は、オフラインでもこれらの機能を使えます。"
  },
  recording: {
    en: "Recording and importing",
    ja: "録音と読み込み"
  },
  audio: {
    en: "The app saves microphone input, audio playing on your Mac, or imported audio along with the title, recording date and time, and duration.",
    ja: "マイクの音声、Macで再生中の音声、または読み込んだ音声を、タイトル、録音日時、録音時間とともに保存します。"
  },
  transcripts: {
    en: "Captions and transcripts",
    ja: "字幕と文字起こし"
  },
  transcriptData: {
    en: "The app converts speech to text and identifies who spoke when. Your library stores the original transcript and your edits.",
    ja: "音声をテキストに変換し、発言時刻と話者を区別します。ライブラリには文字起こしの原文と利用者による編集内容を保存します。"
  },
  ai: {
    en: "AI summaries and search",
    ja: "AI要約と検索"
  },
  aiData: {
    en: "The app uses transcripts to generate summaries, agenda items, and suggested tasks. To find related passages, it stores a search index and numerical representations of what sentences mean.",
    ja: "文字起こしから要約、議題、タスク候補を作成します。関連する内容を探せるように、検索用の索引と、文の意味を数値で表したデータを保存します。"
  },
  notes: {
    en: "Notes and tasks",
    ja: "ノートとタスクの管理"
  },
  noteData: {
    en: "The app manages the notes, screenshots, highlights, projects, assignees, and deadlines you create or save.",
    ja: "利用者が作成・保存したノート、スクリーンショット、ハイライト、プロジェクト、担当者、期限などを管理します。"
  },
  library: {
    en: "The default recording library is <code>~/Library/Application Support/KookaburraMe/Recordings</code>. Importing an audio file creates a copy in the library. If you share a Mac, use separate user accounts and lock the screen when you step away.",
    ja: "録音ライブラリの標準の保存先は<code>~/Library/Application Support/KookaburraMe/Recordings</code>です。音声ファイルを読み込むとライブラリにコピーが作成されます。Macを共有する場合は、ユーザアカウントを分け、席を離れるときは画面をロックしてください。"
  },
  voices: {
    en: "Speaker names and voice recognition",
    ja: "話者名と声の認識"
  },
  voiceScope: {
    en: "Distinguishing speakers within one recording uses different information from recognizing the same person across recordings.",
    ja: "1つの録音で誰がいつ話したかを区別する機能と、別の録音で同じ人を認識する機能では、取り扱う情報が異なります。"
  },
  voiceFeatures: {
    en: "<strong>When you assign a name to a speaker, the app may use their voice to recognize them in future recordings.</strong> If the speaker recognition model is installed and there is enough audio of that person speaking alone, the app converts voice characteristics into numbers and stores them in the library on your Mac. This can also apply to older recordings where you assigned names. The app uses this information to match speakers across recordings.",
    ja: "<strong>話者に手動で名前を付けると、以降の録音で同じ人を認識するために、その人の声が使われることがあります。</strong>話者認識モデルがインストールされていて、その人だけが話している区間が十分にある場合、アプリは声の特徴を数値に変換し、Macのライブラリに保存します。過去に名前を付けた録音も対象になることがあります。この情報は、録音をまたいで話者を照合するために使います。"
  },
  permission: {
    en: "Before recording other people or using voice recognition to identify them, explain the purpose and scope of use and make sure you have the necessary consent and permissions.",
    ja: "ほかの人の会話を録音したり、声から本人を識別する機能を使ったりするときは、目的と利用範囲を伝え、必要な同意や許可を得ていることを確認してください。"
  },
  inputs: {
    en: "By default, the app records <strong>both the microphone and system audio</strong>. To record just one source, change the input before you start. Recording continues even if you close the window. Choose <strong>Stop Recording</strong> to finish.",
    ja: "初期設定では<strong>マイクとシステムオーディオの両方</strong>を録音します。片方だけを録音するには、開始前に入力を変更してください。ウインドウを閉じても録音は続きます。終了するには<strong>「録音を停止」</strong>を選んでください。"
  },
  permissions: {
    en: "The app requests screen recording permission when you capture the screen for a note, and access to Reminders when you add a task to Apple Reminders. You can change these permissions in <strong>System Settings → Privacy &amp; Security</strong> on your Mac. Revoking a permission limits the associated feature. Previously saved data stays in place.",
    ja: "ノートに画面のキャプチャを追加するときは画面収録の許可を、Appleのリマインダーにタスクを登録するときはリマインダーへのアクセス許可を求めます。Macの<strong>「システム設定」→「プライバシーとセキュリティ」</strong>で変更できます。許可を取り消すと該当機能の利用が制限されますが、保存済みのデータは残ります。"
  },
  spotlight: {
    en: "<strong>Recording titles and full transcripts are indexed by Spotlight in macOS.</strong> Search results on your Mac may show transcript content even when the app is closed. Widgets may show recent recording titles and dates. Transcription completion notifications may show recording titles. Keep this in mind when sharing your screen. Notifications already delivered may remain in Notification Center after you delete a recording.",
    ja: "<strong>録音タイトルと文字起こしの全文は、macOSのSpotlightの検索索引に登録されます。</strong>アプリを開いていなくても、Macの検索結果に文字起こしの内容が表示されることがあります。ウィジェットには最近の録音のタイトルと日付が、文字起こしの完了通知には録音タイトルが表示される場合があります。画面共有の際はご注意ください。録音を削除しても、届いた通知が通知センターに残ることがあります。"
  },
  downloads: {
    en: "Downloading AI models",
    ja: "AIモデルのダウンロード"
  },
  downloadData: {
    en: "When you install a model, your Mac requests files from a provider such as Hugging Face. The provider may receive your IP address, the time of the request, and details of the requested files. The app does not send recordings, transcripts, summaries, or search terms to download a model.",
    ja: "モデルをインストールするとき、MacはHugging Faceなどの配布元に必要なファイルをリクエストします。配布元はIPアドレス、リクエストの日時、対象のモデルファイルの情報などを受け取る場合があります。モデルのダウンロードのために録音、文字起こし、要約、検索語を送信することはありません。"
  },
  exports: {
    en: "Optional exports and connections",
    ja: "利用者が選択する書き出しと連携"
  },
  exportInfo: {
    en: "Connecting to an external service may require an account or permission to access it. Check the destination account and sharing settings before exporting. The service’s policies and your settings govern how it keeps and deletes copies.",
    ja: "外部サービスとの連携には、そのサービスのアカウントやアクセス許可が必要な場合があります。書き出す前に保存先のアカウントと共有設定を確認してください。外部サービスに保存したコピーの保管と削除には、そのサービスのポリシーと利用者の設定が適用されます。"
  },
  gmail: {
    en: "Gmail drafts",
    ja: "Gmailの下書き"
  },
  gmailData: {
    en: "When you choose <strong>Save Draft to Gmail</strong>, the app sends the subject, the summary or transcript you selected for the message, and any transcript attachment you chose directly from your Mac to Google. The app does not attach the original audio. You choose the recipients and send the message yourself in Gmail.",
    ja: "<strong>「Gmail に下書きを保存」</strong>を選ぶと、件名、本文に選んだ要約または文字起こし、選択した文字起こしの添付ファイルをMacからGoogleに直接送信します。録音の原本は添付しません。宛先の指定とメールの送信は利用者がGmailで行います。"
  },
  notionData: {
    en: "When you choose <strong>Send to Notion</strong>, the app creates a page in the private section of your selected workspace. It may include the recording title, date and time, transcript, speaker names, timestamps, and saved summary.",
    ja: "<strong>「Notionに送信」</strong>を選ぶと、選択したワークスペースのプライベート領域に新しいページを作成します。録音タイトル、録音日時、文字起こし、話者名、発言時刻、保存済みの要約が含まれる場合があります。"
  },
  apple: {
    en: "Apple Notes and Reminders",
    ja: "Appleのメモとリマインダー"
  },
  appleData: {
    en: "Notes stores the transcript you export. Reminders stores task titles, due dates, and other details you add. Your account settings may allow syncing to other devices. Anyone on a shared list can see titles, due dates, and notes you add.",
    ja: "メモには書き出した文字起こしを、リマインダーにはタスクのタイトルや期限などを保存します。アカウントの設定によってはほかのデバイスにも同期されます。共有リストの参加者はタイトル、期限、追加したメモを閲覧できます。"
  },
  iphone: {
    en: "Versions with iPhone connectivity",
    ja: "iPhone連携に対応したバージョン"
  },
  iphoneData: {
    en: "The app receives recordings and shared tasks from an iPhone you approve. If you enable automatic creation of reminders, detailed notes, or completion status syncing, your settings apply to future items. Recordings you’ve already received stay on your Mac if you turn off transfers or disconnect the iPhone.",
    ja: "接続を承認したiPhoneから録音や共有したタスクなどを受信します。リマインダーへの自動登録、詳細メモの追加、完了状態の同期をオンにすると、以降の項目にその設定が適用されます。受信をオフにしたり接続を解除したりしても、受信済みの録音は残ります。"
  },
  credentials: {
    en: "Google and Notion connection details",
    ja: "GoogleとNotionの接続情報"
  },
  googleUse: {
    en: "When you connect a <strong>Google Account</strong>, the app retrieves the email address of the account where drafts will be saved. Google’s draft management permission (<code>gmail.compose</code>) also allows sending email. The app does not send email or access your inbox or contacts. It uses information from Google only to connect or disconnect the account, confirm the destination account, and create drafts. The Limited Use requirements of the <a href=\"https://developers.google.com/terms/api-services-user-data-policy\">Google API Services User Data Policy</a> apply to the use of Google user data and its transfer to other apps.",
    ja: "<strong>Googleアカウント</strong>を接続すると、アプリは下書きの保存先となるアカウントのメールアドレスを取得します。Googleの下書き管理権限（<code>gmail.compose</code>）にはメール送信も含まれますが、アプリはメールの送信や受信トレイ・連絡先の閲覧を行いません。Googleから取得した情報は、アカウントの接続と解除、保存先の確認、下書きの作成にのみ使用します。Googleユーザーデータの利用とほかのアプリへの転送には、<a href=\"https://developers.google.com/terms/api-services-user-data-policy\">Google APIサービスのユーザーデータポリシー</a>の制限付き使用に関する要件が適用されます。"
  },
  googleDisconnect: {
    en: "The app stores Google connection settings, your account email address, and a refresh token in your Mac keychain. Choosing <strong>Disconnect</strong> deletes the saved credentials from your Mac and asks Google to revoke access. You can also review and revoke access in <a href=\"https://myaccount.google.com/connections\">your Google Account connections</a>. Delete the configuration file you selected and any drafts saved in Gmail separately.",
    ja: "Googleの接続設定、アカウントのメールアドレス、更新トークンはMacのキーチェーンに保存します。<strong>「接続解除」</strong>を選ぶと、Macに保存した認証情報を削除し、Googleにアクセス権の取り消しを依頼します。<a href=\"https://myaccount.google.com/connections\">Googleアカウントの接続管理</a>でもアクセス権を確認し、取り消すことができます。自分で選択した設定ファイルとGmailに保存した下書きは別途削除してください。"
  },
  notionDisconnect: {
    en: "After creating a page, the app stores your <strong>Notion</strong> personal access token in your Mac keychain. Choosing <strong>Disconnect</strong> deletes the token from your Mac. To revoke the token itself, visit the <a href=\"https://www.notion.so/developers/tokens\">Notion developer portal</a>. You can manage existing pages in Notion.",
    ja: "ページ作成後、<strong>Notion</strong>の個人アクセストークンをMacのキーチェーンに保存します。<strong>「接続を解除」</strong>を選ぶと、Macに保存したトークンが削除されます。トークン自体を無効にするには、<a href=\"https://www.notion.so/developers/tokens\">Notionの開発者ポータル</a>で取り消してください。作成済みのページはNotionで管理できます。"
  },
  retention: {
    en: "By default, library items stay on your Mac until you delete them. <strong>Items saved separately may remain after you delete a recording.</strong>",
    ja: "ライブラリのデータは、原則として利用者が削除するまでMacに保存されます。<strong>録音を削除しても、別に保存した項目は残る場合があります。</strong>"
  },
  trash: {
    en: "Moving a recording to the Trash in the app",
    ja: "アプリで録音をゴミ箱に移動する"
  },
  trashData: {
    en: "The app moves the audio file to the Trash on your Mac. It deletes the associated original and edited transcripts, summaries, speaker assignments, notes, screenshots, and task suggestions you have not added. Restoring the audio does not recover the deleted transcripts, summaries, or other associated data.",
    ja: "音声ファイルはMacのゴミ箱に移動します。アプリは、録音に関連する文字起こしの原文と編集内容、要約、話者の割り当て、ノート、スクリーンショット、未登録のタスクを削除します。音声を元に戻しても、削除した文字起こしや要約などは復元されません。"
  },
  removeSpeaker: {
    en: "Deleting a registered speaker",
    ja: "登録した話者を削除する"
  },
  removeSpeakerData: {
    en: "Go to <strong>Speakers → ··· next to the name → Delete Speaker</strong> to delete the registered name and voice data used for automatic recognition. Recordings and transcripts remain in your library.",
    ja: "<strong>「話者」→ 名前の横の「···」→「話者を削除」</strong>を選ぶと、登録名と自動認識用の音声情報を削除できます。録音ファイルと文字起こしの内容は残ります。"
  },
  removeTasks: {
    en: "Removing highlights and tasks",
    ja: "保存したハイライトやタスクを削除する"
  },
  removeTasksData: {
    en: "Deleting a recording leaves registered speakers, tasks and agenda items you added, and separately saved highlights with their read-only notes. Delete these items individually or choose <strong>Remove Highlight</strong> for a saved highlight.",
    ja: "録音を削除しても、登録した話者、タスク、議題、別に保存したハイライトとその中の読み取り専用メモは残ります。各項目を個別に削除するか、ハイライトの<strong>「ハイライトを削除」</strong>を選んでください。"
  },
  removeModels: {
    en: "Deleting an AI model",
    ja: "AIモデルを削除する"
  },
  removeModelsData: {
    en: "Deleting model files leaves your recordings, transcripts, and summaries intact. Turning off semantic search keeps the existing search index.",
    ja: "モデルファイルを削除しても、保存済みの録音、文字起こし、要約は残ります。意味検索をオフにしても、作成済みの検索索引は残ります。"
  },
  copies: {
    en: "Empty the Trash to remove the audio from your Mac’s Trash. Delete original files you imported, exported files, copies in external services, and separate backups wherever they are stored.",
    ja: "ゴミ箱からも音声を削除するには、Macのゴミ箱を空にしてください。読み込み元のファイル、書き出したファイル、外部サービスに保存したコピー、別途作成したバックアップは、それぞれの保存先で削除してください。"
  },
  support: {
    en: "KookaburraMe has no feature that lets the operator remotely view the library on your Mac. When reporting an issue, include the app and macOS versions and describe what happened. Please do not send recordings, transcripts, or credentials. Before attaching screenshots or error logs, redact personal information such as names, file paths, and conversation details.",
    ja: "KookaburraMeには、運営者が利用者のMacのライブラリを遠隔で閲覧する機能はありません。不具合のお問い合わせには、アプリとmacOSのバージョン、問題が発生したときの状況をお知らせください。録音、文字起こし、認証情報は送らないでください。画面の画像やエラーログを添付する場合は、氏名、ファイルパス、会話の内容などの個人情報をあらかじめ隠してください。"
  },
  supportRetention: {
    en: "The operator uses your reply email address, message, and any attachments you send to respond to your inquiry and resolve the issue. The retention period for emails and attachments after an inquiry is resolved has yet to be determined.",
    ja: "運営者は、回答と問題解決のため、返信先のメールアドレス、お問い合わせ内容、利用者が送付した添付資料を取り扱います。対応完了後のメールと添付ファイルの保管期間は未定です。"
  },
  rights: {
    en: "You or your legal representative can contact the operator below to ask to see, correct, or delete your personal information. You can also withdraw your consent or ask the operator to stop processing your information. The operator will verify your identity or your representative’s authority as needed and inform you of the outcome.",
    ja: "ご本人または法定代理人は、下記の窓口を通じて、運営者が保有する個人情報の開示、訂正、削除、取り扱いの停止を求めたり、同意を撤回したりできます。運営者は、必要な範囲で本人確認または代理権の確認を行い、対応結果をお知らせします。"
  },
  operator: {
    en: "Operator",
    ja: "運営者"
  },
  officer: {
    en: "Privacy officer or responsible department",
    ja: "個人情報保護責任者または担当部署"
  },
  same: {
    en: "Same as the operator",
    ja: "同上"
  },
  email: {
    en: "Email",
    ja: "メールアドレス"
  },
  updates: {
    en: "If we change what information we process, why we use it, or how we connect to other services, we will describe the changes on this page and tell you when they take effect. Where separate consent is required, we will obtain it before processing information in the new way.",
    ja: "取り扱う情報、利用目的、連携方法などを変更する場合は、このページで変更内容と施行日をお知らせします。別途同意が必要な場合は、変更後の方法で情報を取り扱う前に同意を得ます。"
  },
};
