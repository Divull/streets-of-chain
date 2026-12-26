# QA — статусы и критерии

## Базовый снимок
- main до миграции: b9cae9c, TEST 04 (Level 10); index 4.0.html имеет тот же Git blob. Корневой index.html — v0.34.
- 47 кадров героя, 8 фоновых и 7 изображений противников, 1 MP3 извлечены из TEST 04, без замены. Редактируемый исходник и offline-сборка воспроизводят эту версию побайтно. Это миграция, не исправление игры.
- Проверка 13 декабря: Desktop Chrome открыл TEST 04, «Играть» запускало сцену, SELECT переключал спецприём, START открывал паузу. Физический iPhone, одновременные касания и слышимость не были проверены.
- Не следует утверждать, что встроенные позы прошли визуальное сравнение с новым утверждённым листом.

## Репорт предыдущего аудита v0.34 (не переносить статусы на TEST 04)
| ID | Замечание | Статус на 9 декабря |
|---|---|---|
| BUG-001 | Дуров скользит | Кадры ходьбы в коде есть; визуально не подтверждено |
| BUG-002 | Анимация ударов | Частично, урон до контакта |
| BUG-003 | Claude не шевелит щупальцами | Смещение полос целой картинки, не независимые щупальца |
| BUG-004 | Статичная арена | Прокрутка в коде есть |
| BUG-005 | Размытые фоны | Открыто |
| BUG-006 | Псевдо-3D | Частично |
| IMP-001 | Размер Павла | Масштабирование в коде есть |
| IMP-002 | Ландшафтный режим | Частично |
Дополнительные обнаруженные проблемы v0.34: попадание за спину, ранний урон, нет анимации атаки Claude, прямоугольники противников, диагональ быстрее, рывок без ограничения, камера до ограничения позиции, перекрытие HUD, ожидание неиспользуемого guard.

## Чек-лист каждого выпуска
1. Запустить из чистого браузера: нет чёрного экрана, необработанных ошибок, меню реагирует. Указать точный коммит и имя сборки.
2. Start запускает/ставит паузу/возобновляет, Select меняет TON BOOST/BAN HAMMER; обе схемы управления и mute. На iPhone проверить два касания, landscape, читабельность и отсутствие обрезаний.
3. Визуально: сравнить соседние кадры бега на медленной скорости, опорные ноги меняются; ходьба не скользит; три кадра падения с головой, не подменены лицо, рост, майка.
4. Перемещение по двум осям, камера следует, глубина и перекрытие объектов по ногам, враги не застревают; уровень не заканчивается/не блокируется раньше времени.
5. Два спецприёма, попадание совпадает с кадром, противники получают урон только в нужной зоне. Проверить разрушаемые объекты и их награды.
6. Музыка: правильный файл и контрольная сумма, media clock идёт после пользовательского действия, отдельно подтвердить слышимость, mute и возврат.
7. Для финального уровня отдельно: Claude двигает щупальцами независимо, глаза следят, мимика меняется; не считать это пройденным на уровне 10 либо при отсутствии босса.
8. Зафиксировать PASS/FAIL/NOT TESTED отдельно для desktop, iPhone, физического Ally. Не публиковать неподтверждённую сборку как готовую.

## TEST 05 — «Город игроков», 25 декабря 2026

Сборка `dist/streets-of-chain-test05.html` из рабочей копии на базе `0563bcc`. Воспроизводится командой `python3 -B tools/build_offline.py`.

| Проверка | Статус |
|---|---|
| Firefox, исходник и автономный HTML | PASS. Меню, запуск, пауза, возобновление, загрузка встроенных ресурсов, консоль без ошибок. |
| Движение, прыжок, разворот врагов, глубина | PASS. Проверены ввод, течение симуляции и кадры игрового поля в desktop и landscape. |
| Ban Hammer | PASS. Попадание после замаха, урон впереди, проверка энергии, удар по финальному боссу. |
| Проходимость уровня | PASS в симуляции управления в Firefox. Все 8 секций, Boss Pepe и Antropic Claude пройдены за 74 игровых секунды с 54 HP. |
| Музыка | PASS для декодирования, запуска, паузы и возобновления. Оригинальный 48-секундный трек встроен в HTML. Слышимость и шов петли на слух — NOT TESTED. |
| Физический iPhone, одновременные касания и ROG Ally | NOT TESTED. |

## TEST 05B — отдельный вариант для ручного тестирования

Основа: e63fc3e, исходная ветка TEST 05 не изменена. Все прежние графические и музыкальные ресурсы сохранены без изменения.

- Убрано невидимое ограничение позиции внутри сегмента при живых врагах. Ранее пропущенные враги не блокируют сюжет; обязательным остаётся Pepe на выходе к мосту.
- Разворот врагов исправлен с учётом исходной ориентации изображений. Машины теперь на проезжей части, с коллизией, обходом и корректным порядком отрисовки.
- Pepe: сигара, предупреждение «ДЫМ!», движущееся облако, урон один раз на облако, возможность уклониться по глубине или прыжком.
- Claude: отдельная 2D-арена моста с фиксированной камерой, горизонтальной линией боя и двумя шкалами здоровья. Сохранена существующая реализация щупалец.
- HUD: портрет Павла крупнее; геймпад L/LT — бег, R/RT — прыжок.
- Три существующие мелодии: Bridge Night (улица), Industrial Core (Pepe), Final Resistance Game Mix (Claude). Не создавались новые аудиоматериалы.
- Для испытаний из главного меню добавлены «Тест: Pepe» и «Тест: Claude». Это тестовые точки входа, обычное прохождение остаётся первым пунктом.
- Проверки: `python3 -B -m unittest discover -s tests -v` и `node tests/test_playability.cjs`. Это проверка логики с имитацией ввода и рендеринга Node, не физический геймпад и не физический iPhone. Слышимость и оценка музыки на слух не подтверждены.

### TEST 05B — корректировка музыки, тактики и парковки
- Прежняя музыка улицы **Final Resistance Game Mix** восстановлена с прежней громкостью; Pepe (Industrial Core) и Claude (Final Resistance Game Mix) не изменены.
- У обоих боссов появился отдельный период отхода после атаки, затем возобновление подхода. Во время отхода они продолжают смотреть на Павла.
- Машины выровнены по двум параллельным рядам парковки (далёкий/близкий), коллизия соответствует масштабу, ближние на 18% крупнее.
- 14 проверок логики и 5 проверок сборки проходят; физический контроллер и восприятие звука остаются ручными проверками.
- На мосту добавлены наклонный дождь (два сгруппированных слоя линий), ветер и редкий пролёт одной бумажки/пакета. Только визуальный эффект, без воздействия на персонажей; звук не добавлялся.
- Редкая одиночная молния с плавной краткой засветкой всей игровой области; при системной настройке уменьшенной анимации засветка отключена. Проверка ограничивает интенсивность и исключает влияние на игровое состояние.

### Test 05B r3 — music, coastal bridge and vehicles (2026-12-24 UTC)
- Music uses one persistent HTMLAudioElement (browser media permission remains attached to the same element). Street cue stays the original Final Resistance Game Mix. Industrial Core starts when Pepe enters the viewport and remains during encounter; music resumes on next input if browser blocks playback. Claude cue unchanged. Browser Chrome: street 58 s media playing; Pepe 56.08 s media active, time advanced 1.03 → 4.93 s; Claude 58 s media active. No game audio playback error observed. Audible device output and iOS Safari NOT TESTED.
- Bridge arena now looks across actual water toward an independently drawn coastal city, with only the current bridge deck and railing in foreground. Rain/litter/lightning remain unchanged; leaves deferred at owner's request.
- Sedan, hatchback, SUV, station wagon, van: distinct body sizes/paint and cached canvas vehicle shapes (existing sedan sprite unchanged). All share character depth scale and consistent collision footprint. Browser visual: start, parking, Pepe, Claude tested. New parking entry in test menu allows direct comparison of foreground/background cars.
- PASS: 18 playability + 5 migration tests. Existing source art and audio byte integrity verified. iPhone/physical controller NOT TESTED.

### Test 05B r4 — walk, robots, cars and portrait (2026-12-25 UTC)
- Native three-quarter vehicle art redrawn with distinct body profiles, windshield/door/trim and wheel arches; broad underbody/contact shadows anchor tires to pavement. Same parking positions, scales and collision dimensions. Existing sedan and source images unchanged; generated new raster art unavailable due to image quota.
- Walk uses distance-driven alternating planted/swing legs, painted from existing approved texture segments with torso intact. No walking in place against an obstacle. Original run frames untouched. All four phases inspected in Chrome QA canvas; actual touch movement and parking scene verified. Visual naturalness on physical iPhone remains for owner review.
- Pixelverse and Mechaversus now signal, launch dodgeable arcade energy shots, and cool down; parked vehicles stop projectiles. Player health changes only on contact. Run, bosses, approved music and bridge weather preserved.
- Portrait now fits full approved 80x80 image instead of cutting off bottom of face. PASS 21 playability + 5 migration checks. No game console errors observed; physical controller and iPhone remain NOT TESTED.

### Test 05B r5 — flatter gait, cigar smoke, guard and crate rewards
- Walk: low swing clearance, straight stance leg, foot remains flat. Moved phase proportional to actual displacement and depth; normal speed 125, original running speed/frames unchanged. Six visual poses checked in Chrome.
- Pepe smoke raised to cigar-tip level and visible combat cloud grows from that point; gameplay damage lane unchanged. Rendered mouth alignment verified.
- Hold A+B (keyboard J+K) for frontal forearm guard; chip damage remains, rear attacks and smoke bypass guard; dedicated R/RB/RT still jump. Footer updated. Logic tested; physical multi-touch/gamepad chord NOT TESTED.
- Props drop visible Gram (+10 local score currency), health (+20) or energy (+30). Approach to collect; unavailable health/energy at full remain on ground. Chrome: broke first crate with X, golden pickup appeared; walked over it and GRAM counter changed 0 → 10. No network economy or purchases.
- PASS: 27 playability + 5 migration checks; approved art/audio unchanged. iPhone and physical controller NOT TESTED.

### Test 05B r6 — comic encounters and bridge gate
- Pepe and Claude get two short animated portrait panels, alternating speaker focus and letter-by-letter text. Simulation pauses (boss soundtrack continues), and A or START skips the sequence. Pepe intro triggers once at first reveal; Claude uses the intro on arena entry. Browser Chrome: both dialogues visibly rendered, then fights started automatically; no game console errors observed.
- After Pepe is defeated, walk to the marked НА МОСТ entrance on the far lane at the end of the map. Walking into the right screen edge alone does not start the Claude fight. Gate/lock/transition and intro pause/skip covered by automated tests; full manual level traversal NOT TESTED.
- PASS: 30 playability checks + 5 migration checks. All source art and audio retained unchanged.

### Test 05B r7 — light jog and longer expressive dialogues
- Retired the articulated walk entirely at owner's request (the in-between gait should feel like a light jog). Ordinary movement uses the exact approved intact run sequence at 156 world units/sec, distance-timed at ~8.7 frames/sec. Run remains 216 and 12 frames/sec with identical art. Chrome movement checked; subjective gait on iPhone remains for owner review.
- Each speech panel now lasts 4.1 seconds instead of 3.1, text revealed at 39 characters/sec. Pavel nods, blinks and moves his mouth; Pepe moves lips and cigar smoke with a subtle lean; Claude squints and reacts with animated eyes/jaw. Runtime composite only; approved source sprites preserved and reduced-motion disables character motion. Both dialogues and transition verified in Chrome.
- PASS: 31 playability + 5 migration tests. Physical controller and iPhone not tested.

### Test 05B r8 — iOS long-press browser menus
- Disable WebKit text selection/callouts and native dragging on all game layers, including controls, menu and transparent playfield. Capture and cancel contextmenu/selectstart/dragstart; clear accidental selections. Non-passive touch handlers cancel native gestures on the playfield and pointer-driven controls, while Start/Select and menu buttons retain click behavior and menu scrolling is not canceled.
- Gameplay, dialogue, approved sprite and music assets unchanged from r7. Physical iPhone Safari long-press and multitouch remain NOT TESTED.
- PASS: 33 playability + 5 migration tests. Chrome: start, right-click without native menu, held direction, weapon switch, pause/resume; no game console errors (browser extension messages excluded). iOS Safari requires physical verification.

### Test 05B r9 — boss music and bridge reward drops
- Street soundtrack remains Final Resistance Game Mix. Pepe keeps Industrial Core. Claude uses the existing distinct original Bridge Night cue, beginning during his first dialogue and continuing through the fight. All three source recordings remain unchanged. Both introductions explicitly request the encounter cue (same playing element, no restart at end).
- Every four successful nonlethal hits on Claude, a health (+20 HP) or energy (+30 energy) pickup flies from the boss onto the arena floor on Pavel's side; priority based on the actual shortage, two items maximum on screen. Pick up by approaching after landing, not an automatic refund. Misses, killing blow and already defeated boss cannot drop new loot. Existing street drops unchanged.
- Physical iPhone and subjective suitability of the bridge music remain for owner review.
- PASS 37 playability + 5 migration tests. Chrome Claude cue advanced from 0.16s to 7.05s during the two panels and 15.69s in battle, 48s track. Actual projectiles/specials yielded visible health and energy; moved over energy and saw ENERGY +30 with HUD replenishing. No game console errors.

### Test 05B r10 — larger right-side touch controls
- ABXY landscape buttons increased from 54 CSS px each to 62–70 px depending on viewport height; portrait/desktop from 54–64 to 60–76 px. Gap increased from 5 to 7 px; labels larger and R trigger wider with minimum height 50. Left d-pad, center buttons, gamepad mappings, touch handling, music and gameplay unchanged.
- Physical iPhone remains for owner verification.
- PASS 37 playability + 5 migration tests. Chrome actual game within 844×390 and 568×320 viewports: ABXY measured 70×70 and 62×62, respectively, with 7 px gaps; no overlap of controller controls; X action verified. Physical iOS not tested.

### Test 05B r11 — new sprite art, coastal bridge and Pavel's dialogue
- ImageGen source atlases saved unchanged under assets/references/generated/ (cars, six regular enemies, bridge panorama). Four distinct cars replace the canvas models with cropped, alpha-preserving WebP sprites; the original blue sedan is retained. Existing parking positions, shared depth, collision and contact shadows are unchanged. Images are fitted proportionally without stretching.
- Six regular enemy designs use new cropped full-body sprites matching approved identities and colors. Individually articulated source-textured legs alternate their lift, and existing movement, direction, hitboxes and attack logic remain intact. Pepe, Claude and all approved Pavel combat frames remain unchanged; earlier source art remains as loading fallback and archived reference.
- Pavel's portrait now retains its entire original mouth and facial geometry; subtle nod/whole-portrait movement, blink and brow remain. Removed the artificial oscillating painted lip. Original face, dialogue text/timing and reduced-motion behavior preserved.
- New coherent panoramic bridge background shows distant night city across water, actual horizontal railing and wet, reflective playable deck. Existing live rain, litter, lightning, boss music and bridge combat unchanged. No unrelated soundtrack or gameplay additions.
- PASS 41 playability + 5 migration tests. Chrome: launch, visible updated enemies/vehicles, parking, control input and pause, Claude dialogue and fight, new backdrop/rain, 48s boss media playing with current time 14.47s. No game console errors. Physical iPhone, physical controller, audible sound and complete real-device level run NOT TESTED.

### Test 05B r12 — three Claude forms and Clawd transformation
- Three new transparent ImageGen alternatives without added eyes or mouth: A (organic radial rays), B (rounded orange icon core with ivory starburst, default), C (energized radial arms). The old v0.34 Claude remains selectable as Classic. Original combat logic, hit collision, damage, reward drops, music, controls and all other approved art are unchanged.
- Main menu «Образы Claude» shows individual image thumbnails; selecting a form saves the preference locally and opens the existing test encounter. Normal play and comic portrait use that same saved form. Variant C and A draw the center and animated ray texture instead of adding facial features. Classic retains previous art.
- The lethal hit now triggers a 4.3s victory sequence: fold and shrink Claude, soft localized non-strobing glow, small rectangular Clawd pixel pet with brief hop, then normal «МОСТ ОТКРЫТ!» screen with pet. Completion score unchanged; combat clock and attacks freeze after lethal hit; no added reward on repeat hit. Reduced-motion disables glow, rotation, and hop. «Тест: превращение в Clawd» in the test-only art menu uses the normal lethal-hit code path to preview the outcome quickly.
- PASS 45 playability + 5 migration tests. Chrome: generated B comic/battle, separate A and C battle forms, shrink and localized pet emergence on bridge, final win screen with 1510 points in the test-only preview and no game errors. 844×390 / 568×320 landscape Chrome iframe: all art menu choices and navigation buttons visible, no scroll/overflow; smaller viewport uses two columns. Physical iPhone, physical controller, full defeat-by-hand and audible device output NOT TESTED.

### Test 05B r13 — asymmetrical icon rays
- Added D · Иконка · асимметрия, newly generated with an irregular ivory starburst and unequal ray angles/lengths closer to the app icon reference; no face. D is default and preselected in the art menu. A/B/C and Classic remain independently selectable. R12's B default preference is migrated to D once; R12 did not record whether B was manually chosen, so any previous B selection is also migrated. A/C/Classic remain as selected, and selecting B in R13 is retained thereafter.
- Landscape art choices use two columns for A/B/C/D with full-width Classic, transformation preview and back buttons. The new label fits even on 568×320 without scrolling. No changes to boss mechanics, original assets, transformation, controller, bridge or music.
- PASS 46 playability + 5 migration tests. Chrome: migrated the previous B preference to D, all five art choices plus preview/back and navigation visible in 844×390 and 568×320 with no scroll, new D faceless comic portrait and actual battle on bridge rendered, no game console errors. Same victory path tested automatically. Physical iPhone/controller and full defeat-by-hand NOT TESTED.

### Test 05B r14 — approved orange Claude and square Clawd
- F is the user-approved exact long-ray orange Claude artwork (the untouched PNG source is retained), displayed with its original white eyes and black zigzag mouth, pseudo-3D light/shadow, asymmetric rays and two squid-like suction club tentacles. Proportional lossless WebP conversion preserves its colors and alpha. The short rays and face are one unchanged core; two distinct Canvas texture masks bend independently at fixed attachment points. Directional lunges align with the existing strike timing and reach; the inactive arm sways independently. A/B/C/D and Classic remain selectable. Previous D default preferences migrate once to F (R13 lacked a flag to distinguish manual D from its default); R14 records explicit selections. All prior variants remain intact.
- The mouthless, visibly square Clawd replaces only the victory pet: exact source retained, alpha-visible crop, proportional runtime scale. Existing 4.3s shrink/transform, final win score and dedicated preview retained. No soundtrack, controller or gameplay changes.
- PASS 48 playability + 5 migration tests, offline embed and JS syntax. Automated tests verify both separate tentacle masks, pinned roots, directional extension, preserved unmodified facial painting, selectable forms, migration, pet asset path and victory flow. Physical iPhone/controller, audible hardware output and full battle defeat-by-hand NOT TESTED. Browser visual QA of exact build is handled separately.
- Approved follow-up: the same mouthless square pet briefly has a tiny surprise square (1.84–2.14s) and stepped smile (2.23–2.61s) during the existing emergence hop. Drawn as runtime pixel expressions on the unchanged transparent pet sprite, never on the idle/end card; reduced-motion stays mouthless. No timing, score or audio changes. PASS 49 playability + 5 migration tests after expression adjustment.

### Test 05B r15 — arcade FIGHT! start cue
- Both boss introductions now transition to an original high-contrast gold/orange FIGHT! title for exactly one second, whether the dialogue expires or the player skips it. Combat, movement, elapsed game time, cooldowns and inputs are held until the cue disappears. Reduced-motion uses a static title; the already playing encounter soundtrack continues without restart or additional samples. The dedicated Clawd transformation test bypasses the cue.
- PASS 51 playability + 5 migration checks, including both bosses, camera/AI/input/time freeze, resumed movement, music continuity, automatic and skipped dialogue, reset and transformation preview. Exact offline build embeds unchanged assets. Physical device and audio output NOT TESTED; browser visual QA handled separately.
- Voice follow-up: the original synthesized English "Fight!" line (0.836s, no reused game voice/music recording) is embedded as a small MP3 and decoded into the existing gesture-unlocked effects AudioContext. Plays exactly once when the title begins, respects master sound/FX controls (independent from music), reduces the current boss track volume to 40% for the speech, then restores it without pause/restart. Reset, mute and menu exits cancel a pending/playing voice safely; Clawd-only preview remains silent of this cue. Tests verify one playback per boss, nonduplication, mute, music-off, volume restore, and exact voice embedding, with all original music assets unchanged. PASS 52 playability + 5 migration; audible output on the user's device NOT TESTED.

### Test 05B r16 — cinematic final battle
- User-approved original Bridge Final Showdown (152 BPM) replaces Bridge Night only. Street Resistance Seamless retains the previous marimba recording, trims its ~1.96 s silent tail, aligns to the 32-bar phrase and softens the breakdown with new supporting percussion/strings. Previous MP3s preserved. Pepe's Industrial Core unchanged.
- FIGHT! uses blood-red lettering with no backing or stripes. New original synthetic sharp martial-style English cue (not a recording from a game). Existing audio/mute and cue timing preserved.
- All eleven ordinary Claude rays have independent pinned radial length/sway; two long squid graspers keep the established strike path. Face and approved art unchanged. Reduced motion fixes ordinary rays in place.
- Physical-sounding synthesized punch/heavy impact/guard, swing and paper-plane rustle replace oscillator-only hits; effects use cached buffers and honor FX/mute.
- Future design idea (not implemented): Gram-funded multi-hit combo with new sprites, separate from the two existing specials; balance and activation still to agree.
- PASS 58 playability + 5 migration checks. Physical iPhone, hardware audio and full playthrough not verified.

### Test 05B r17 — boss Pepe and animated Claude comic
- Boss Pepe now has 340 HP, visible close-range cigar-smoke windup, medium-range counterfeit coin throws, bounded dodge/retreat after successive hits, lane sidestep and faster windup under half health. Projectiles can be dodged or guarded; smoke remains a lane/jump hazard. The original pose/art and soundtrack remain.
- Defeat clears remaining attacks, plays a 2.7 second shrink-to-plush transition using the new green Plush Pepe with pink heart; pet remains harmless until the bridge. No real NFT or on-chain action.
- Eight approved idle/transition sprites have only their enclosed dark background alpha repaired; original RGB/dimensions preserved. Original assets remain archived in place.
- Approved Claude portrait animates the eleven ordinary rays and two graspers using dialogue time. During combat, nonmodal periodic speech reads exactly '404 / Vault not found!'.
- PASS 63 playability + 5 migration checks. Physical iPhone/audio/full completion by hand not tested.

### Test 05B r18 — complete alpha audit and eye tracking
- All 47 original Pavel sprite files were individually inspected on a contrasting background. Eight R17 idle frame fixes remain. 28 additional frames receive strictly alpha-only cleanup of the verified opaque navy between-leg background (24 currently used, four archived/future frames). RGB values, dimensions, silhouette, clothing and animation order remain unchanged; original files are retained. Guard, punch, kick, run, walk, hurt, fall, jump and special frames are covered.
- Approved Claude retains exact original facial geometry, eyebrows, mouth and rays. Original static pupil areas are covered only inside the traced eye whites; independently positioned new pupils follow Pavel's actual side and jump height, even while an attack locks Claude's movement direction. Dialogue continues using the existing live animated portrait.
- PASS 65 playability + 5 migration checks. Real iOS remains for owner verification.

### Test 05B r19 — Gram combo and idle animation training
- Approved GRAM RUSH (two punches / high kick) and GRAM RISE (two punches / uppercut with new 3-frame art) alternate on successive activations after collecting 20 Gram charge. Collection adds 10 to total and charge, activation consumes charge only; two old specials and their energy remain independent. Direction, attack timing, collision, real hit counter, cancel/hold guards and knockback/lift are driven by game simulation. Combo uses the independent touch button, C on keyboard, R3 on standard gamepad.
- Menu adds "Тест: комбо": isolated first street section, twelve blue Gram pickups and seven 145 HP patrolling enemies that engage near Pavel. Normal campaign reset remains intact.
- Three approved idle mini-animations (paper plane, phone, coin toss/catch) cycle after four seconds of inactivity, stop immediately on input/attack/hurt, and use cosmetic objects only. No captions in game. Source strips preserved; runtime frames have transparent alpha and asset-gate checks.
- All Gram pickups, HUD labels and Pepe projectile bundles are blue with the classic white Toncoin triangular facet symbol (in-game currency only); distinct projectile stacking and rotation kept. Original soundtrack and other sprites unchanged.
- PASS 71 playability + 5 migration checks. Physical iOS/audio/gamepad and full manual completion not verified.

### Test 05B r20 — leaner athletic Pavel (preview)
- User-approved comparison targets smaller upper arms, shoulder caps and slightly narrower chest, while keeping the existing face, height, clothes and movements.
- A reversible, cached local sprite rendering profile covers all 53 gameplay frames, including combo variants, guard, falls/jumps and the three idle motions. Original art files, timing, frame dimensions, anchors, physics, audio and enemy behaviour are unchanged. The new default is athletic; settings can switch back to classic at any time.
- NAPI Canvas QA verifies actual rendered pixels change on all 53 frames, each retains its original dimensions, and checks representative standing, running, punch, uppercut and idle poses visually. Browser/device playtest is separate.

### Test 05B r21 — release the paper plane from Pavel’s hand
- The Y throw now attaches the paper fold to the outstretched hand on punch frame 03 and follows the hero's actual facing, lane scale, bridge scale and scaled jump height. Travel is horizontal; original hit timing, target lane, 12 damage, duration and speed are preserved. No artwork, controls, music or character proportions changed.
- PASS: 74 playability checks + 5 migration/build checks. Includes Y attack/update with bridge and two street depths, both directions, grounded/airborne and both character profiles, plus close-range and off-lane Claude checks. Lite and offline HTML built. Physical iPhone, physical controller and audible output NOT TESTED here.

### R22 — independent Chapter I playtest
- Five user-approved bot designs and First Bug in a gated 4-wave street route, one continuous dawn city image. Individual speed, hit points, attack wind-up, melee/ranged virus, boss retreat. New level scene toggles do not change the existing city/bridge modes.
- No Gram economy/specials/charge/coin idle for the 2013 chapter. Existing attack, movement, block, jump and corrected paper-plane launch reused. Original First Connection music. Intro V3 is a skippable silent animated candidate; no fight time accrues while it plays.
- PASS 78 playability + 5 migration/build checks. Physical iOS/device controller/audio not verified.
