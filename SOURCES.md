# Источники каталога

Дата получения данных — **3 декабря 2026 года**, московское время. Проверка проведена однократно.

## Популярность

| Источник | Наблюдения на дату проверки |
| --- | --- |
| [Steam Game and Player Statistics](https://store.steampowered.com/stats/stats/?l=english) и [Steam Charts](https://store.steampowered.com/charts/) | Публичный список одновременных игроков Steam показывал Cyberpunk 2077, Red Dead Redemption 2, Grand Theft Auto V Enhanced, Rainbow Six Siege и Call of Duty. Показатель Call of Duty относится к общему приложению Steam, поэтому его нельзя приписать отдельной части. |
| [Xbox Most played games, США](https://www.xbox.com/en-US/games/browse/Popular) | GTA VI стояла первой в полученном списке. Среди ближайших позиций были Call of Duty, GTA V и Red Dead Redemption 2. В выдаче также присутствовали Forza Horizon 5 и EA SPORTS FC 27. |
| [PlayStation Store, загрузки за октябрь 2026](https://blog.playstation.com/2026/11/04/playstation-store-october-2026s-top-downloads/) | Modern Warfare 4 возглавляла списки PS5 в обеих опубликованных группах регионов. GTA V входила в обе группы; Cyberpunk 2077 и ARC Raiders фигурировали в ЕС. Red Dead Redemption 2 возглавляла оба списка PS4. |
| [PlayStation Store, загрузки за сентябрь 2026](https://blog.playstation.com/2026/10/22/playstation-store-september-2026s-top-downloads/) | Forza Horizon 5 входила в оба опубликованных списка PS5, а God of War — в оба списка PS4. |
| [Grand Theft Auto VI: Out Now](https://www.rockstargames.com/VI/out-now) | Rockstar указывает 19 ноября 2026 года и две платформы релиза: PS5 и Xbox Series X\|S. Октябрьский срез PlayStation предшествует релизу игры. |

Источники охватывают разные аудитории, периоды и показатели. Для всех 16 игр сопоставимого показателя нет. Главная и сортировка «По популярности» используют один **редакционный порядок** из `data.js`. В начало вынесены свежий GTA VI, Red Dead Redemption 2 с сигналами на трёх площадках, Cyberpunk 2077 со Steam и PS5, GTA V с присутствием на трёх площадках и Modern Warfare 4 с сильным сигналом PlayStation. Дальше порядок учитывает сигналы для отдельных площадок и разнообразие жанров. Изменение фильтра сохраняет относительный порядок. Интерфейс не показывает оценочных чисел игроков, продаж или рейтингов.

## Издания и платформы

Карточки показывают платформы, доступные в демонстрации. Год относится к первому выпуску игры, а не к выходу её порта на каждую платформу. Названия и содержимое сверены со страницами издателей и витрин, описание написано для демонстрации. Ссылки издателей хранятся в `data.js`, ссылки Steam формируются по указанным там идентификаторам.

- [GTA VI у Rockstar](https://www.rockstargames.com/VI/out-now), [GTA V у Rockstar](https://www.rockstargames.com/gta-v), [GTA V Enhanced в Steam](https://store.steampowered.com/app/3240220/) и [Red Dead Redemption 2 у Rockstar](https://www.rockstargames.com/reddeadredemption2/).
- [Cyberpunk 2077 у CD Projekt Red](https://www.cyberpunk.net/), [Elden Ring у Bandai Namco](https://en.bandainamcoent.eu/elden-ring/elden-ring), [God of War у PlayStation](https://www.playstation.com/en-us/games/god-of-war/) и [ПК-издание в Epic](https://store.epicgames.com/en-US/p/god-of-war).
- [Forza Horizon 5 на PS5, Xbox и ПК](https://support.forza.net/hc/en-us/articles/39144665637651-Forza-Horizon-5-on-PS5-FAQ), [Hogwarts Legacy у издателя](https://www.hogwartslegacy.com/en-us/faq) и [Baldur’s Gate 3 у Larian](https://forums.larian.com/ubbthreads.php?Number=874803&ubb=showflat).
- [Modern Warfare 4 у Activision](https://www.callofduty.com/blog/2026/05/call-of-duty-modern-warfare-4-announcement), [Modern Warfare III в Steam](https://store.steampowered.com/app/2519060/), [EA SPORTS FC 27 у EA](https://www.ea.com/games/ea-sports-fc/fc-27/buy) и [ARC Raiders у Embark](https://arcraiders.com/).
- [Battlefield 6 у EA](https://www.ea.com/games/battlefield/battlefield-6/faq), [Rainbow Six Siege у Ubisoft](https://www.ubisoft.com/en-us/game/rainbow-six/siege) и [Horizon Forbidden West у PlayStation](https://www.playstation.com/en-us/games/horizon-forbidden-west/).

## Визуальные материалы

- Иконки интерфейса взяты из [Lucide](https://lucide.dev/) версии 1.87.0 и поставляются локально. [Лицензия](assets/lucide-LICENSE.txt).
- Ночной фон главной создан для проекта по предоставленному визуальному референсу. Для четырёх других сцен витрины используются [Red Dead Redemption 2](https://store.steampowered.com/app/1174180/), [Cyberpunk 2077](https://store.steampowered.com/app/1091500/), [Grand Theft Auto V Enhanced](https://store.steampowered.com/app/3240220/) и [Modern Warfare 4](https://store.steampowered.com/app/4435490/). Эти кадры подгружаются с CDN Steam. Адреса находятся в `showcase.js`.
- GTA VI использует иллюстрацию **Jason and Lucia Robbery (With Logo)** и три места из официальной галереи [Rockstar Games Downloads](https://www.rockstargames.com/VI/downloads/artwork-wallpapers). Галерея Rockstar описывает эти материалы как доступные для скачивания и публикации. Опубликованные в проекте копии уменьшены и сохранены в WebP.
- Обложки и скриншоты остальных игр подгружаются напрямую с официального CDN Steam. Исходные адреса записаны в `media.js`. Для GTA V используется классическая коллажная обложка, для Cyberpunk 2077 — основная обложка без плашки обновления. Права на изображения остаются у правообладателей.
- Steam, Xbox и PlayStation взяты из [Font Awesome Brands](https://fontawesome.com/license/free), иконки под CC BY 4.0. Epic Games, Rockstar и Ubisoft взяты из [Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md). Товарные знаки используются для обозначения платформ.
- Шрифт Manrope распространяется по SIL Open Font License 1.1. Копия лицензии находится в [assets/manrope-OFL.txt](assets/manrope-OFL.txt). Интерфейс, подсветка и композиция платформенных панелей в герое созданы для проекта по предоставленному визуальному референсу.
