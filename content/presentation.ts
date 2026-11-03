import type { Locale } from './site'

/*
 * Company presentation “Proof of Concept for manufacturers” (/presentation), from the final colour deck in the
 * DIOXOID identity file (Nov 2026). The copy was edited against the deck: typos, the stage names (one list of
 * 7 stages everywhere), the ROI example (its “net effect” meant two different numbers), all 9 metrics explained,
 * contacts added. The deck's market-overview slide was an internal research note and is left out.
 */

export type Tone = 'grey' | 'dark' | 'ink' | 'blue' | 'orange' | 'outline' | 'gradient'
export type Chip = { text: string; tone?: Tone }
export type Card = { num?: string; title?: string; sub?: string; text?: string | string[]; items?: string[]; tone?: Tone; head?: boolean; foot?: [string, string] }
export type Block =
  | { k: 'label'; text: string }
  | { k: 'flow'; items: Chip[]; arrows?: boolean; size?: 's' | 'm' | 'l' }
  | { k: 'cards'; items: Card[]; cols?: number; size?: 's' | 'm' }
  | { k: 'note'; tone?: Tone | 'bar' | 'plain'; title?: string; text?: string | string[]; items?: string[]; chips?: string[]; big?: boolean; center?: boolean }
  | { k: 'steps'; items: Array<{ label: string; title: string; text: string }> }
  | { k: 'row'; cols: Block[][]; widths?: number[] }
  | { k: 'contacts' }
export type Slide =
  | { kind: 'cover'; title: string; sub: string; lead: string; tags: string[] }
  | { kind?: 'slide'; title: string; lead?: string; blocks: Block[]; layout?: 'split' }

type Deck = { name: string; tag: string; label: string; contactsTitle: string; slides: Slide[] }

const ru: Deck = {
  name: 'Proof of Concept для производства',
  tag: 'презентация компании / 2026',
  label: 'Презентация',
  contactsTitle: 'Обсудить процесс',
  slides: [
    {
      kind: 'cover',
      title: 'Proof of Concept для производственных предприятий',
      sub: '7 этапов работы: от исследования процесса до масштабирования решения.',
      lead: 'Исследуем производственные процессы, выявляем точки потерь, проверяем технические решения и рассчитываем экономический эффект до полноценного внедрения.',
      tags: ['AI', 'Process optimization', 'Industrial automation'],
    },
    {
      title: 'Помогаем производственным предприятиям находить потенциал повышения эффективности и проверять решения на данных',
      blocks: [
        { k: 'label', text: '4 направления работы:' },
        { k: 'flow', size: 'l', items: [{ text: 'Исследование процессов', tone: 'blue' }, { text: 'Анализ производственных показателей', tone: 'blue' }, { text: 'Разработка Proof of Concept', tone: 'blue' }, { text: 'Внедрение технологических решений', tone: 'blue' }] },
        { k: 'label', text: 'Полный цикл включает 7 этапов:' },
        { k: 'flow', arrows: true, items: [{ text: 'Первичная встреча' }, { text: 'Исследование' }, { text: 'Формирование гипотез' }, { text: 'Техническая и финансовая оценка' }, { text: 'PoC', tone: 'orange' }, { text: 'Производственный пилот' }, { text: 'Внедрение', tone: 'dark' }] },
        { k: 'row', widths: [1.15, 1], cols: [
          [{ k: 'note', tone: 'plain', big: true, text: 'Основная задача — связать технические изменения с конкретными бизнес-показателями: себестоимостью продукции, объёмом брака, производительностью оборудования, длительностью производственного цикла и трудозатратами.' }],
          [{ k: 'note', tone: 'dark', title: 'Результат:', text: 'Документированная проблема, проверенная техническая гипотеза, измеренные показатели и финансовая модель дальнейшего внедрения.' }],
        ] },
      ],
    },
    {
      title: 'Исследуем производственный процесс, технически проверяем решение и рассчитываем экономический эффект',
      blocks: [
        { k: 'cards', cols: 3, items: [
          { num: '01', title: 'Определение бизнес-цели', text: 'Работа начинается с одной конкретной бизнес-цели. Мы исследуем процесс, анализируем доступные данные, выявляем ограничения и формируем гипотезы.' },
          { num: '02', title: 'Proof of Concept', text: 'По результатам исследования выбираем гипотезу для проверки, определяем критерии успеха, разрабатываем экспериментальное решение и проводим испытания.' },
          { num: '03', title: 'Экономический расчёт', text: 'После PoC оцениваем технические показатели, определяем условия производственного пилота и рассчитываем экономическую целесообразность внедрения.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'plain', big: true, text: 'У каждого этапа свои результаты и критерии завершения. Решение о продолжении проекта заказчик принимает на основании измеренных данных.' }],
          [{ k: 'note', tone: 'dark', center: true, text: 'Мы не продаём нейросети, компьютерное зрение или автоматизацию как самостоятельные услуги. Мы исследуем конкретную задачу предприятия и подбираем технологию под её решение.' }],
        ] },
      ],
    },
    {
      title: 'На каждом участке производства есть факторы, которые влияют на качество, производительность и себестоимость',
      lead: 'Производственный процесс складывается из операций, оборудования, сотрудников, материалов и контрольных процедур.',
      blocks: [
        { k: 'label', text: 'Мы исследуем 4 группы факторов:' },
        { k: 'cards', cols: 4, items: [
          { title: 'Качество продукции', text: 'Брак, переделка, позднее обнаружение дефектов, повторяющиеся отклонения и дополнительный расход материалов.' },
          { title: 'Производительность', text: 'Простои оборудования, время цикла, переналадки, ожидание между операциями и ограничения пропускной способности.' },
          { title: 'Трудозатраты', text: 'Ручной сбор данных, повторяющиеся операции, подготовка отчётности и передача информации между подразделениями.' },
          { title: 'Управляемость', text: 'Неполная история производственных событий, задержки в принятии решений и недостаточная детализация причин отклонений.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'orange', title: 'Для каждой проблемы определяем 3 параметра:', chips: ['Фактическая частота возникновения', 'Влияние на процесс', 'Финансовые последствия'] }],
          [{ k: 'note', tone: 'dark', big: true, text: 'Если данных недостаточно, проблема фиксируется как гипотеза, а не как установленный факт.' }],
        ] },
      ],
    },
    {
      layout: 'split',
      title: 'Исследование строится на последовательном переходе от фактов к проверяемым гипотезам',
      blocks: [
        { k: 'note', tone: 'orange', big: true, text: 'Результат — перечень обоснованных гипотез с приоритетами и планом дальнейшей работы.' },
        { k: 'steps', items: [
          { label: 'Шаг 1', title: 'Сбор фактов', text: 'Изучаем производственные процессы, оборудование, регламенты, показатели и документацию предприятия.' },
          { label: 'Шаг 2', title: 'Выявление сигналов', text: 'Анализируем повторяющиеся отклонения, задержки, ручные операции, простои и недостатки существующих методов контроля.' },
          { label: 'Шаг 3', title: 'Формирование гипотез', text: 'Для каждого проблемного участка определяем возможную причину, механизм её возникновения и варианты решения.' },
          { label: 'Шаг 4', title: 'Проверка', text: 'Используем интервью, производственные данные, наблюдение за процессом и анализ реальных сценариев работы.' },
          { label: 'Шаг 5', title: 'Оценка', text: 'Определяем экономический потенциал, доступность данных, техническую реализуемость, стоимость проверки и возможные риски.' },
        ] },
      ],
    },
    {
      title: 'Мы исследуем 4 области производственной деятельности',
      blocks: [
        { k: 'cards', cols: 4, items: [
          { head: true, tone: 'grey', title: 'Контроль качества', text: 'Выявление визуальных дефектов, классификация отклонений, анализ повторяющегося брака и автоматизация отдельных контрольных операций.' },
          { head: true, tone: 'grey', title: 'Управление производством', text: 'Анализ загрузки оборудования, причин простоев, времени производственного цикла, переналадок и производственных очередей.' },
          { head: true, tone: 'grey', title: 'Работа с данными', text: 'Сбор информации с оборудования и из информационных систем, автоматизация отчётности, объединение данных по заказам и партиям.' },
          { head: true, tone: 'grey', title: 'Внутренние операции', text: 'Автоматизация документооборота, передачи информации между подразделениями, контроля регламентов и повторяющихся ручных действий.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'bar', big: true, text: 'Для каждой области определяются исходные показатели, потенциальный эффект, требования к данным и технические ограничения.' }],
          [{ k: 'note', tone: 'dark', center: true, text: 'Приоритет получают процессы, в которых можно измерить результат и связать изменение процесса с экономическими показателями предприятия.' }],
        ] },
      ],
    },
    {
      title: 'Полный цикл работы Dioxoid Digital состоит из 7 этапов',
      blocks: [
        { k: 'row', widths: [1.45, 1, 1.15], cols: [
          [{ k: 'cards', cols: 1, items: [{ head: true, tone: 'blue', title: 'Диагностика и оценка', items: ['01 / Первичная встреча — бизнес-цель и выбор процесса для исследования', '02 / Исследование — интервью, анализ данных и карта текущего процесса AS-IS', '03 / Формирование гипотез — возможные причины проблем и приоритеты решений', '04 / Техническая и финансовая оценка — данные, ресурсы, ограничения, затраты и потенциальный эффект'], foot: ['Ориентир по срокам', '1–3 недели'] }] }],
          [{ k: 'cards', cols: 1, items: [{ head: true, tone: 'blue', title: 'Проверка гипотезы', items: ['05 / Proof of Concept — проверка технической гипотезы в ограниченных условиях'], foot: ['Ориентир по срокам', '2–6 недель'] }] }],
          [{ k: 'cards', cols: 1, items: [{ head: true, tone: 'ink', title: 'Внедрение', items: ['06 / Производственный пилот — испытание решения на выбранном участке', '07 / Внедрение и масштабирование — интеграция, обучение сотрудников, контроль KPI и оценка экономического результата'], foot: ['Сроки', 'рассчитываются отдельно'] }] }],
        ] },
        { k: 'note', tone: 'orange', center: true, text: 'Каждый этап завершается документированным результатом и решением о целесообразности дальнейших инвестиций.' },
      ],
    },
    {
      title: 'Первый этап — исследование производственного процесса',
      blocks: [
        { k: 'row', cols: [
          [
            { k: 'note', tone: 'outline', title: 'Серия глубинных интервью', text: 'Говорим с производственным персоналом, технологами, отделом качества, техническими специалистами и руководством. В зависимости от сложности процесса — 3–8 интервью с теми, кто выполняет операции, контролирует качество или принимает решения.' },
            { k: 'note', tone: 'bar', big: true, text: 'Изучаем последовательность операций, оборудование, программные системы, распределение ответственности, доступные показатели и существующие методы контроля.' },
          ],
          [
            { k: 'label', text: 'Для каждой операции фиксируем 6 групп параметров:' },
            { k: 'flow', size: 's', items: [{ text: 'Время выполнения' }, { text: 'Время ожидания' }, { text: 'Используемые ресурсы' }, { text: 'Доступность данных' }, { text: 'Качество результата' }, { text: 'Возникающие отклонения' }] },
            { k: 'note', tone: 'ink', text: 'Дополнительно анализируем историю производственных событий, причины повторных операций, простои и фактические способы устранения проблем.' },
            { k: 'note', tone: 'blue', title: 'Результат этапа:', text: 'Карта процесса AS-IS, описание участников, перечень исходных KPI и список гипотез для проверки. Количество интервью и глубина анализа зависят от масштаба процесса.' },
          ],
        ] },
      ],
    },
    {
      title: 'Картирование процесса и последовательности операций',
      blocks: [
        { k: 'row', cols: [
          [{ k: 'note', tone: 'outline', title: 'Модель AS-IS', text: ['Отражает текущий процесс: операции, исполнителей, оборудование, входные данные, результаты и контрольные точки.', 'Для каждой операции при наличии данных измеряем 4 параметра: время выполнения, время ожидания, частоту ошибок и стоимость задействованных ресурсов.'] }],
          [{ k: 'note', tone: 'ink', title: 'Модель TO-BE', text: ['Целевой сценарий работы процесса. Для каждого изменения фиксируем ожидаемый эффект, необходимые ресурсы, новые контрольные точки и критерии проверки.', 'Например, если качество контролируется вручную через определённые интервалы, исследование покажет фактическую периодичность проверок, время обнаружения отклонений и объём продукции, выпущенной до корректировки. Затем можно проверить гипотезу об автоматическом обнаружении отклонений и измерить её влияние на процесс.'] }],
        ] },
        { k: 'note', tone: 'bar', big: true, text: 'Результат — две модели процесса, AS-IS и TO-BE, с описанием операций, показателей и предполагаемых изменений.' },
      ],
    },
    {
      title: 'Формирование перечня гипотез, которые влияют на эффективность процесса',
      blocks: [
        { k: 'row', widths: [1, 1.35], cols: [
          [
            { k: 'note', tone: 'bar', big: true, text: 'После исследования формируем перечень гипотез, которые могут повлиять на эффективность выбранного процесса.' },
            { k: 'note', tone: 'blue', title: 'Для каждой гипотезы определяются:', items: ['Проблема', 'Подтверждающие факторы', 'Предполагаемая причина', 'Вариант решения', 'Исходный показатель', 'Целевое значение', 'Методика испытаний'] },
          ],
          [
            { k: 'label', text: 'Каждая гипотеза оценивается по 5 критериям:' },
            { k: 'flow', size: 's', items: [{ text: 'Экономический потенциал' }, { text: 'Достоверность данных' }, { text: 'Техническая реализуемость' }, { text: 'Стоимость проверки' }, { text: 'Риски' }] },
            { k: 'note', tone: 'ink', big: true, text: 'Приоритизация делит гипотезы на 3 категории: первоочередные, требующие дополнительных данных и нецелесообразные на текущем этапе.' },
            { k: 'note', tone: 'plain', text: 'Например, гипотеза с высоким потенциальным эффектом может получить низкий приоритет, если для её проверки нет данных или нужна дорогостоящая модернизация оборудования. Итог — реестр гипотез с приоритетами, требованиями к данным и планом проверки. Целевые значения KPI устанавливаются по исходным данным предприятия и согласовываются до начала эксперимента.' },
          ],
        ] },
      ],
    },
    {
      title: 'Proof of Concept — ограниченный технический эксперимент для проверки конкретной гипотезы',
      blocks: [
        { k: 'label', text: 'Работа включает 8 шагов:' },
        { k: 'flow', arrows: true, size: 's', items: [{ text: 'Формулирование гипотезы', tone: 'outline' }, { text: 'Границы эксперимента', tone: 'outline' }, { text: 'Подготовка данных', tone: 'outline' }, { text: 'Тестовая среда', tone: 'outline' }, { text: 'Разработка прототипа', tone: 'outline' }, { text: 'Проведение испытаний', tone: 'orange' }, { text: 'Измерение результатов', tone: 'outline' }, { text: 'Отчёт', tone: 'dark' }] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'grey', text: ['Для компьютерного зрения это могут быть precision, recall, доля пропущенных дефектов, частота ложных срабатываний и время обработки изображения.', 'Для автоматизации — доля успешно обработанных операций, точность результата, время выполнения и частота ошибок.', 'Объём тестовой выборки зависит от типа задачи, разнообразия данных и требуемой точности. Единого числа тестов для всех проектов нет.'] }],
          [
            { k: 'note', tone: 'bar', text: ['До начала PoC согласовываются критерии успеха: например, минимальная допустимая точность, предельная частота ложных срабатываний и максимальное время обработки.', 'PoC проверяет техническую гипотезу в заданных условиях. Производственный эффект подтверждается на следующем этапе.'] },
            { k: 'note', tone: 'dark', title: 'Результат:', text: 'Экспериментальный прототип или воспроизводимый тест, таблица измерений, описание ограничений и рекомендации по дальнейшим действиям.' },
          ],
        ] },
      ],
    },
    {
      title: 'Производственный пилот на выбранном участке после успешной технической проверки',
      blocks: [
        { k: 'label', text: 'Пилот включает 5 этапов:' },
        { k: 'cards', cols: 5, size: 's', items: [
          { num: '01', title: 'Подготовка участка' }, { num: '02', title: 'Фиксация исходных KPI' }, { num: '03', title: 'Интеграция решения' }, { num: '04', title: 'Эксплуатационные испытания' }, { num: '05', title: 'Оценка результатов' },
        ] },
        { k: 'cards', cols: 3, items: [
          { tone: 'outline', title: 'До начала испытаний', text: ['Согласовываем продолжительность наблюдения, критерии успеха, допустимые отклонения и условия остановки.', 'Наблюдение длится несколько смен, недель или полный производственный цикл — в зависимости от частоты событий и нужного объёма данных.'] },
          { tone: 'grey', title: 'Во время испытаний', text: ['Измеряем стабильность работы, точность результатов, количество ошибок, влияние на производственный процесс и дополнительные затраты.', 'Для производственного контроля отдельно могут измеряться время обнаружения отклонения, количество дефектов, объём переделки и длительность простоев.'] },
          { tone: 'ink', title: 'По итогам испытаний', text: ['Формируем отчёт с исходными и полученными показателями, выявленными ограничениями и рекомендациями.', 'Решение о внедрении принимается по согласованным критериям и фактическим результатам пилота.'] },
        ] },
      ],
    },
    {
      title: 'Экономическая оценка связывает технические результаты с показателями предприятия',
      blocks: [
        { k: 'row', widths: [1.35, 1], cols: [
          [
            { k: 'label', text: 'В зависимости от задачи используем 9 основных метрик:' },
            { k: 'cards', cols: 3, size: 's', items: [
              { tone: 'blue', title: 'OEE', text: 'общая эффективность оборудования' },
              { tone: 'blue', title: 'Scrap rate', text: 'доля брака' },
              { tone: 'blue', title: 'Yield', text: 'доля годной продукции' },
              { tone: 'blue', title: 'Throughput', text: 'объём выпуска за период' },
              { tone: 'blue', title: 'Cycle time', text: 'длительность производственного цикла' },
              { tone: 'blue', title: 'Lead time', text: 'время от заказа до готовой продукции' },
              { tone: 'blue', title: 'Downtime', text: 'время простоев' },
              { tone: 'blue', title: 'Labor hours', text: 'трудозатраты в человеко-часах' },
              { tone: 'blue', title: 'Cost per unit', text: 'себестоимость единицы продукции' },
            ] },
            { k: 'note', tone: 'orange', text: 'Финансовая модель включает первоначальные инвестиции, стоимость оборудования, разработки, интеграции, лицензий, обучения, поддержки и эксплуатации.' },
          ],
          [
            { k: 'note', tone: 'grey', text: 'Для каждой метрики фиксируем исходное значение, источник данных, формулу расчёта, период измерения и ответственного. До испытаний определяем базовый уровень, после PoC или пилота — изменение относительно него.' },
            { k: 'note', tone: 'outline', text: 'При анализе учитываем объём выпуска, ассортимент, загрузку оборудования, сменность и другие факторы, которые могут повлиять на результат.' },
            { k: 'note', tone: 'dark', big: true, text: 'Результат — измеренная динамика KPI и финансовая оценка выбранного решения.' },
          ],
        ] },
      ],
    },
    {
      title: 'Экономическая модель показывает финансовую целесообразность внедрения',
      blocks: [
        { k: 'label', text: 'Расчёт состоит из 5 этапов:' },
        { k: 'cards', cols: 5, size: 's', items: [
          { tone: 'outline', num: '1', title: 'Стоимость текущего процесса', text: 'Затраты на брак, переделку, материалы, простои оборудования и трудозатраты.' },
          { tone: 'outline', num: '2', title: 'Изменение показателей', text: 'Фактическое изменение показателей после испытаний.' },
          { tone: 'outline', num: '3', title: 'Перевод в деньги', text: 'С учётом объёмов производства и стоимости ресурсов.' },
          { tone: 'outline', num: '4', title: 'Затраты на решение', text: 'Эксплуатационные и другие расходы, связанные с решением.' },
          { tone: 'outline', num: '5', title: 'ROI и окупаемость', text: 'Возврат инвестиций и срок окупаемости.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'grey', title: 'Формулы расчёта', items: ['Годовой чистый эффект = годовой валовой эффект − дополнительные годовые расходы', 'ROI первого года = (годовой чистый эффект − первоначальные инвестиции) / первоначальные инвестиции × 100%', 'Срок окупаемости = первоначальные инвестиции / (годовой чистый эффект / 12)'] }],
          [{ k: 'note', tone: 'ink', title: 'Пример расчёта', items: ['Валовой эффект — 120 000 BYN в год, расходы на эксплуатацию — 12 000 BYN в год, инвестиции — 40 000 BYN', 'Годовой чистый эффект: 120 000 − 12 000 = 108 000 BYN', 'ROI первого года: (108 000 − 40 000) / 40 000 = 170%', 'Срок окупаемости: 40 000 / 9 000 ≈ 4,4 месяца'] }],
        ] },
        { k: 'note', tone: 'plain', center: true, text: 'Все значения в примере условные. В реальном проекте расчёт строится на данных предприятия, а прогнозируемый эффект отделяется от подтверждённого.' },
      ],
    },
    {
      title: 'Пример: исследование процесса во флексографской печати',
      lead: 'Рабочая гипотеза: задержка в обнаружении отклонений качества может приводить к дополнительному браку и расходам на корректировку печати.',
      blocks: [
        { k: 'cards', cols: 5, size: 's', items: [
          { head: true, tone: 'outline', title: 'Этап 1', sub: 'Исследование', text: 'Изучаем периодичность проверок, способы обнаружения дефектов, процесс корректировки, оборудование и доступные данные по заказам.' },
          { head: true, tone: 'outline', title: 'Этап 2', sub: 'Исходные показатели', text: 'Измеряем время между проверками, время обнаружения отклонения, объём продукции до корректировки, долю брака, длительность переналадки и стоимость материалов.' },
          { head: true, tone: 'outline', title: 'Этап 3', sub: 'PoC', text: 'Проверяем, можно ли находить согласованные визуальные дефекты по изображениям оттиска: собираем тестовый набор, задаём классы дефектов, измеряем точность, пропуски и ложные срабатывания.' },
          { head: true, tone: 'outline', title: 'Этап 4', sub: 'Производственный пилот', text: 'Система работает на ограниченном участке и передаёт сигналы ответственному специалисту. Измеряем время обнаружения отклонений, количество дефектов и объём продукции до корректировки.' },
          { head: true, tone: 'outline', title: 'Этап 5', sub: 'Финансовая оценка', text: 'Рассчитываем стоимость исходных потерь, измеренное изменение показателей, затраты на внедрение и ожидаемую окупаемость.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'dark', title: 'Результат:', text: 'Решение о целесообразности внедрения, основанное на фактических данных.' }],
          [{ k: 'note', tone: 'blue', center: true, text: 'Все показатели этого сценария определяются при исследовании конкретного предприятия. До получения данных численные результаты не прогнозируются.' }],
        ] },
      ],
    },
    {
      title: 'Заказчик получает результаты, которые можно проверить и использовать для управленческих решений',
      blocks: [
        { k: 'cards', cols: 4, items: [
          { head: true, tone: 'grey', title: 'После диагностики', items: ['Карта процесса AS-IS', 'Перечень проблем и подтверждающих фактов', 'Анализ доступных данных', 'Реестр гипотез и модель TO-BE'] },
          { head: true, tone: 'grey', title: 'После PoC', items: ['Экспериментальный прототип или тестовый контур', 'Методика испытаний', 'Результаты измерений', 'Описание ограничений и рекомендации'] },
          { head: true, tone: 'grey', title: 'После пилота', items: ['Отчёт об эксплуатации', 'Динамика KPI', 'Оценка технических рисков', 'Финансовая модель и план внедрения'] },
          { head: true, tone: 'grey', title: 'После внедрения', items: ['Работающая система', 'Документация и регламенты', 'Инструкции для сотрудников', 'Мониторинг показателей'] },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'orange', text: 'Для каждого этапа заранее устанавливаются критерии приёмки, сроки, состав работ и перечень результатов.' }],
          [{ k: 'note', tone: 'ink', text: 'Документированный результат есть после каждого этапа, а дальнейшие инвестиции планируются с учётом итогов предыдущей проверки.' }],
        ] },
      ],
    },
    {
      layout: 'split',
      title: 'Dioxoid Digital ведёт производственную задачу на протяжении всего цикла',
      lead: 'От исследования процесса до технической проверки, финансового обоснования и внедрения.',
      blocks: [
        { k: 'note', tone: 'ink', text: 'В рамках проекта формируются карта процесса, реестр гипотез, результаты испытаний, финансовая модель и план реализации.' },
        { k: 'label', text: 'Наш подход строится на 4 принципах:' },
        { k: 'steps', items: [
          { label: '01', title: 'Доказательность', text: 'Каждая гипотеза опирается на факты, данные или явно обозначенные допущения.' },
          { label: '02', title: 'Измеримость', text: 'Для каждой проверки заранее определяются исходные показатели и критерии успеха.' },
          { label: '03', title: 'Экономическая обоснованность', text: 'Технические результаты связываются с затратами, производительностью и финансовым эффектом.' },
          { label: '04', title: 'Поэтапность', text: 'Переход от исследования к PoC, пилоту и внедрению происходит по результатам предыдущего этапа.' },
        ] },
        { k: 'note', tone: 'bar', text: 'Основной продукт Dioxoid Digital — последовательная проверка производственных гипотез с документированием результатов и оценкой целесообразности внедрения.' },
      ],
    },
    {
      title: 'Как начать сотрудничество?',
      lead: 'Начать можно с рабочей встречи по одному производственному процессу.',
      blocks: [
        { k: 'cards', cols: 4, items: [
          { num: '01', title: 'Первая встреча', text: 'Определяем бизнес-цель, границы процесса, участников, доступные показатели, состояние данных и технические ограничения.' },
          { num: '02', title: 'Коммерческое предложение', text: 'После встречи готовим предложение с составом работ, сроками, стоимостью и критериями завершения.' },
          { num: '03', title: 'Первый этап работы', text: 'Его результат:', items: ['Описание текущего процесса', 'Перечень подтверждённых проблем', 'Приоритизированный список гипотез'] },
          { num: '04', tone: 'ink', title: 'Дальнейшие шаги', text: 'Выбираем одну гипотезу для технической проверки и определяем для неё критерии успеха, набор данных, план испытаний и предварительную финансовую модель.' },
        ] },
        { k: 'note', tone: 'blue', center: true, text: 'Стоимость и сроки дальнейшей работы определяются после оценки сложности задачи и доступных ресурсов.' },
        { k: 'contacts' },
      ],
    },
  ],
}

const en: Deck = {
  name: 'Proof of Concept for manufacturing',
  tag: 'company presentation / 2026',
  label: 'Presentation',
  contactsTitle: 'Discuss your process',
  slides: [
    {
      kind: 'cover',
      title: 'Proof of Concept for manufacturing companies',
      sub: 'Seven stages of work: from process research to scaling the solution.',
      lead: 'We research production processes, find where losses happen, test technical solutions and calculate the economic effect before full-scale rollout.',
      tags: ['AI', 'Process optimization', 'Industrial automation'],
    },
    {
      title: 'We help manufacturers find room for efficiency gains and test solutions on data',
      blocks: [
        { k: 'label', text: 'Four lines of work:' },
        { k: 'flow', size: 'l', items: [{ text: 'Process research', tone: 'blue' }, { text: 'Production metrics analysis', tone: 'blue' }, { text: 'Proof of Concept development', tone: 'blue' }, { text: 'Technology rollout', tone: 'blue' }] },
        { k: 'label', text: 'The full cycle has 7 stages:' },
        { k: 'flow', arrows: true, items: [{ text: 'First meeting' }, { text: 'Research' }, { text: 'Hypotheses' }, { text: 'Technical and financial assessment' }, { text: 'PoC', tone: 'orange' }, { text: 'Production pilot' }, { text: 'Rollout', tone: 'dark' }] },
        { k: 'row', widths: [1.15, 1], cols: [
          [{ k: 'note', tone: 'plain', big: true, text: 'The core task is to tie technical changes to specific business metrics: unit cost, scrap volume, equipment productivity, production cycle time and labour costs.' }],
          [{ k: 'note', tone: 'dark', title: 'Outcome:', text: 'A documented problem, a tested technical hypothesis, measured metrics and a financial model for further rollout.' }],
        ] },
      ],
    },
    {
      title: 'We research the production process, test the solution technically and calculate the economic effect',
      blocks: [
        { k: 'cards', cols: 3, items: [
          { num: '01', title: 'Business goal', text: 'Work starts with one specific business goal. We study the process, analyse the available data, identify constraints and form hypotheses.' },
          { num: '02', title: 'Proof of Concept', text: 'Based on the research, we choose a hypothesis to test, set success criteria, build an experimental solution and run the tests.' },
          { num: '03', title: 'Economic calculation', text: 'After the PoC we assess the technical metrics, define the conditions for a production pilot and calculate whether rollout pays off.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'plain', big: true, text: 'Each stage has its own deliverables and completion criteria. The client decides whether to continue based on measured data.' }],
          [{ k: 'note', tone: 'dark', center: true, text: 'We do not sell neural networks, computer vision or automation as standalone services. We study the company’s specific problem and choose the technology to solve it.' }],
        ] },
      ],
    },
    {
      title: 'Every production area has factors that affect quality, productivity and cost',
      lead: 'A production process is made of operations, equipment, people, materials and control procedures.',
      blocks: [
        { k: 'label', text: 'We look at 4 groups of factors:' },
        { k: 'cards', cols: 4, items: [
          { title: 'Product quality', text: 'Scrap, rework, late defect detection, recurring deviations and extra material consumption.' },
          { title: 'Productivity', text: 'Equipment downtime, cycle time, changeovers, waiting between operations and throughput limits.' },
          { title: 'Labour', text: 'Manual data collection, repetitive operations, reporting and passing information between departments.' },
          { title: 'Manageability', text: 'Incomplete history of production events, delayed decisions and too little detail on the causes of deviations.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'orange', title: 'For each problem we define 3 parameters:', chips: ['Actual frequency', 'Impact on the process', 'Financial consequences'] }],
          [{ k: 'note', tone: 'dark', big: true, text: 'If there is not enough data, the problem is recorded as a hypothesis, not as an established fact.' }],
        ] },
      ],
    },
    {
      layout: 'split',
      title: 'Research moves step by step from facts to testable hypotheses',
      blocks: [
        { k: 'note', tone: 'orange', big: true, text: 'Outcome: a list of substantiated hypotheses with priorities and a plan for further work.' },
        { k: 'steps', items: [
          { label: 'Step 1', title: 'Collecting facts', text: 'We study the production processes, equipment, regulations, metrics and documentation of the company.' },
          { label: 'Step 2', title: 'Finding signals', text: 'We analyse recurring deviations, delays, manual operations, downtime and gaps in the existing control methods.' },
          { label: 'Step 3', title: 'Forming hypotheses', text: 'For each problem area we define a possible cause, how it arises and the options for solving it.' },
          { label: 'Step 4', title: 'Verification', text: 'We use interviews, production data, process observation and analysis of real working scenarios.' },
          { label: 'Step 5', title: 'Assessment', text: 'We estimate the economic potential, data availability, technical feasibility, cost of testing and possible risks.' },
        ] },
      ],
    },
    {
      title: 'We research 4 areas of production activity',
      blocks: [
        { k: 'cards', cols: 4, items: [
          { head: true, tone: 'grey', title: 'Quality control', text: 'Detecting visual defects, classifying deviations, analysing recurring scrap and automating individual inspection operations.' },
          { head: true, tone: 'grey', title: 'Production management', text: 'Analysing equipment load, causes of downtime, production cycle time, changeovers and production queues.' },
          { head: true, tone: 'grey', title: 'Data', text: 'Collecting data from equipment and information systems, automating reporting, joining data on orders and batches.' },
          { head: true, tone: 'grey', title: 'Internal operations', text: 'Automating document flow, information hand-offs between departments, compliance checks and repetitive manual actions.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'bar', big: true, text: 'For each area we define baseline metrics, potential effect, data requirements and technical constraints.' }],
          [{ k: 'note', tone: 'dark', center: true, text: 'Priority goes to processes where the result can be measured and the change in the process can be tied to the company’s economic metrics.' }],
        ] },
      ],
    },
    {
      title: 'The full Dioxoid Digital cycle has 7 stages',
      blocks: [
        { k: 'row', widths: [1.45, 1, 1.15], cols: [
          [{ k: 'cards', cols: 1, items: [{ head: true, tone: 'blue', title: 'Diagnostics and assessment', items: ['01 / First meeting — the business goal and the process to research', '02 / Research — interviews, data analysis and an AS-IS map of the current process', '03 / Hypotheses — possible causes of problems and solution priorities', '04 / Technical and financial assessment — data, resources, constraints, costs and potential effect'], foot: ['Typical duration', '1–3 weeks'] }] }],
          [{ k: 'cards', cols: 1, items: [{ head: true, tone: 'blue', title: 'Hypothesis testing', items: ['05 / Proof of Concept — testing the technical hypothesis under limited conditions'], foot: ['Typical duration', '2–6 weeks'] }] }],
          [{ k: 'cards', cols: 1, items: [{ head: true, tone: 'ink', title: 'Rollout', items: ['06 / Production pilot — testing the solution in a selected area', '07 / Rollout and scaling — integration, staff training, KPI control and assessment of the economic result'], foot: ['Duration', 'estimated separately'] }] }],
        ] },
        { k: 'note', tone: 'orange', center: true, text: 'Each stage ends with a documented result and a decision on whether further investment makes sense.' },
      ],
    },
    {
      title: 'Stage one: researching the production process',
      blocks: [
        { k: 'row', cols: [
          [
            { k: 'note', tone: 'outline', title: 'A series of in-depth interviews', text: 'We talk to production staff, process engineers, quality control, technical specialists and management. Depending on the process, that is 3–8 interviews with the people who run the operations, control quality or make decisions.' },
            { k: 'note', tone: 'bar', big: true, text: 'We study the sequence of operations, equipment, software, the split of responsibilities, available metrics and existing control methods.' },
          ],
          [
            { k: 'label', text: 'For each operation we record 6 groups of parameters:' },
            { k: 'flow', size: 's', items: [{ text: 'Processing time' }, { text: 'Waiting time' }, { text: 'Resources used' }, { text: 'Data availability' }, { text: 'Output quality' }, { text: 'Deviations' }] },
            { k: 'note', tone: 'ink', text: 'We also analyse the history of production events, the causes of repeated operations, downtime and how problems are actually fixed.' },
            { k: 'note', tone: 'blue', title: 'Stage outcome:', text: 'An AS-IS process map, a description of the people involved, baseline KPIs and a list of hypotheses to test. The number of interviews and the depth of analysis depend on the scale of the process.' },
          ],
        ] },
      ],
    },
    {
      title: 'Mapping the process and the sequence of operations',
      blocks: [
        { k: 'row', cols: [
          [{ k: 'note', tone: 'outline', title: 'AS-IS model', text: ['Shows the current process: operations, performers, equipment, inputs, outputs and control points.', 'Where data exists, we measure 4 parameters for each operation: processing time, waiting time, error rate and the cost of the resources involved.'] }],
          [{ k: 'note', tone: 'ink', title: 'TO-BE model', text: ['The target scenario for the process. For each change we record the expected effect, required resources, new control points and test criteria.', 'For example, if quality is checked manually at set intervals, the research shows the actual inspection frequency, how long it takes to detect a deviation and how much product is made before it is corrected. Then a hypothesis about automatic deviation detection can be tested and its effect on the process measured.'] }],
        ] },
        { k: 'note', tone: 'bar', big: true, text: 'Outcome: two process models, AS-IS and TO-BE, describing the operations, metrics and planned changes.' },
      ],
    },
    {
      title: 'Building the list of hypotheses that affect process efficiency',
      blocks: [
        { k: 'row', widths: [1, 1.35], cols: [
          [
            { k: 'note', tone: 'bar', big: true, text: 'After the research we list the hypotheses that could affect the efficiency of the chosen process.' },
            { k: 'note', tone: 'blue', title: 'For each hypothesis we define:', items: ['The problem', 'Supporting evidence', 'The likely cause', 'A possible solution', 'Baseline value', 'Target value', 'Test method'] },
          ],
          [
            { k: 'label', text: 'Each hypothesis is scored on 5 criteria:' },
            { k: 'flow', size: 's', items: [{ text: 'Economic potential' }, { text: 'Data reliability' }, { text: 'Technical feasibility' }, { text: 'Cost of testing' }, { text: 'Risks' }] },
            { k: 'note', tone: 'ink', big: true, text: 'Prioritisation sorts hypotheses into 3 groups: test first, need more data, and not worth it at this stage.' },
            { k: 'note', tone: 'plain', text: 'For example, a hypothesis with a high potential effect can get a low priority if there is no data to test it or it needs an expensive equipment upgrade. The result is a hypothesis register with priorities, data requirements and a test plan. Target KPI values are set from the company’s baseline data and agreed before the experiment starts.' },
          ],
        ] },
      ],
    },
    {
      title: 'Proof of Concept: a limited technical experiment to test one specific hypothesis',
      blocks: [
        { k: 'label', text: 'The work has 8 steps:' },
        { k: 'flow', arrows: true, size: 's', items: [{ text: 'Stating the hypothesis', tone: 'outline' }, { text: 'Experiment scope', tone: 'outline' }, { text: 'Data preparation', tone: 'outline' }, { text: 'Test environment', tone: 'outline' }, { text: 'Prototype', tone: 'outline' }, { text: 'Testing', tone: 'orange' }, { text: 'Measuring results', tone: 'outline' }, { text: 'Report', tone: 'dark' }] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'grey', text: ['For computer vision this can be precision, recall, the share of missed defects, the false positive rate and image processing time.', 'For automation: the share of operations processed successfully, result accuracy, processing time and error rate.', 'The size of the test sample depends on the task, the variety of data and the required accuracy. There is no single number of tests for every project.'] }],
          [
            { k: 'note', tone: 'bar', text: ['Success criteria are agreed before the PoC starts: for example, the minimum acceptable accuracy, the maximum false positive rate and the maximum processing time.', 'A PoC tests the technical hypothesis under set conditions. The production effect is confirmed at the next stage.'] },
            { k: 'note', tone: 'dark', title: 'Outcome:', text: 'An experimental prototype or a reproducible test, a measurement table, a description of limitations and recommendations for next steps.' },
          ],
        ] },
      ],
    },
    {
      title: 'A production pilot in a selected area after a successful technical test',
      blocks: [
        { k: 'label', text: 'The pilot has 5 stages:' },
        { k: 'cards', cols: 5, size: 's', items: [
          { num: '01', title: 'Preparing the area' }, { num: '02', title: 'Recording baseline KPIs' }, { num: '03', title: 'Integrating the solution' }, { num: '04', title: 'Operational testing' }, { num: '05', title: 'Assessing results' },
        ] },
        { k: 'cards', cols: 3, items: [
          { tone: 'outline', title: 'Before testing', text: ['We agree on the observation period, success criteria, acceptable deviations and stop conditions.', 'Observation lasts several shifts, weeks or a full production cycle, depending on how often events occur and how much data is needed.'] },
          { tone: 'grey', title: 'During testing', text: ['We measure stability, accuracy, the number of errors, the effect on the production process and additional costs.', 'For production control we can also measure the time to detect a deviation, the number of defects, rework volume and downtime.'] },
          { tone: 'ink', title: 'After testing', text: ['We prepare a report with baseline and achieved metrics, the limitations found and recommendations.', 'The rollout decision is made against the agreed criteria and the actual pilot results.'] },
        ] },
      ],
    },
    {
      title: 'Economic assessment ties technical results to the company’s metrics',
      blocks: [
        { k: 'row', widths: [1.35, 1], cols: [
          [
            { k: 'label', text: 'Depending on the task we use 9 core metrics:' },
            { k: 'cards', cols: 3, size: 's', items: [
              { tone: 'blue', title: 'OEE', text: 'overall equipment effectiveness' },
              { tone: 'blue', title: 'Scrap rate', text: 'share of defective output' },
              { tone: 'blue', title: 'Yield', text: 'share of good output' },
              { tone: 'blue', title: 'Throughput', text: 'output per period' },
              { tone: 'blue', title: 'Cycle time', text: 'length of the production cycle' },
              { tone: 'blue', title: 'Lead time', text: 'time from order to finished product' },
              { tone: 'blue', title: 'Downtime', text: 'time equipment stands idle' },
              { tone: 'blue', title: 'Labor hours', text: 'labour in person-hours' },
              { tone: 'blue', title: 'Cost per unit', text: 'cost of one unit of output' },
            ] },
            { k: 'note', tone: 'orange', text: 'The financial model includes the initial investment and the cost of equipment, development, integration, licences, training, support and operation.' },
          ],
          [
            { k: 'note', tone: 'grey', text: 'For each metric we record the baseline value, data source, formula, measurement period and owner. The baseline is set before testing; after the PoC or pilot we measure the change against it.' },
            { k: 'note', tone: 'outline', text: 'The analysis accounts for output volume, product mix, equipment load, shift patterns and other factors that can affect the result.' },
            { k: 'note', tone: 'dark', big: true, text: 'Outcome: measured KPI dynamics and a financial assessment of the chosen solution.' },
          ],
        ] },
      ],
    },
    {
      title: 'The economic model shows whether rollout pays off',
      blocks: [
        { k: 'label', text: 'The calculation has 5 steps:' },
        { k: 'cards', cols: 5, size: 's', items: [
          { tone: 'outline', num: '1', title: 'Cost of the current process', text: 'Scrap, rework, materials, equipment downtime and labour.' },
          { tone: 'outline', num: '2', title: 'Change in metrics', text: 'The actual change in metrics after testing.' },
          { tone: 'outline', num: '3', title: 'Converting to money', text: 'Taking production volumes and resource costs into account.' },
          { tone: 'outline', num: '4', title: 'Cost of the solution', text: 'Operating and other costs related to the solution.' },
          { tone: 'outline', num: '5', title: 'ROI and payback', text: 'Return on investment and payback period.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'grey', title: 'Formulas', items: ['Annual net effect = annual gross effect − additional annual costs', 'First-year ROI = (annual net effect − initial investment) / initial investment × 100%', 'Payback period = initial investment / (annual net effect / 12)'] }],
          [{ k: 'note', tone: 'ink', title: 'Worked example', items: ['Gross effect: 120,000 BYN a year; operating costs: 12,000 BYN a year; investment: 40,000 BYN', 'Annual net effect: 120,000 − 12,000 = 108,000 BYN', 'First-year ROI: (108,000 − 40,000) / 40,000 = 170%', 'Payback period: 40,000 / 9,000 ≈ 4.4 months'] }],
        ] },
        { k: 'note', tone: 'plain', center: true, text: 'All values in the example are illustrative. In a real project the calculation is based on the company’s data, and the forecast effect is kept separate from the confirmed one.' },
      ],
    },
    {
      title: 'Example: researching a flexographic printing process',
      lead: 'Working hypothesis: late detection of quality deviations may lead to extra scrap and press correction costs.',
      blocks: [
        { k: 'cards', cols: 5, size: 's', items: [
          { head: true, tone: 'outline', title: 'Stage 1', sub: 'Research', text: 'We study inspection frequency, how defects are detected, the correction process, the equipment and available order data.' },
          { head: true, tone: 'outline', title: 'Stage 2', sub: 'Baseline metrics', text: 'We measure the time between inspections, time to detect a deviation, output before correction, scrap rate, changeover time and material cost.' },
          { head: true, tone: 'outline', title: 'Stage 3', sub: 'PoC', text: 'We test whether agreed visual defects can be found in images of the print: we build a test set, define defect classes and measure accuracy, misses and false positives.' },
          { head: true, tone: 'outline', title: 'Stage 4', sub: 'Production pilot', text: 'The system runs in a limited area and alerts the responsible specialist. We measure time to detect deviations, the number of defects and output before correction.' },
          { head: true, tone: 'outline', title: 'Stage 5', sub: 'Financial assessment', text: 'We calculate the cost of the original losses, the measured change in metrics, rollout costs and the expected payback.' },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'dark', title: 'Outcome:', text: 'A decision on whether rollout makes sense, based on actual data.' }],
          [{ k: 'note', tone: 'blue', center: true, text: 'All metrics in this scenario are determined while researching a specific company. No numerical results are forecast before the data is in.' }],
        ] },
      ],
    },
    {
      title: 'The client gets results that can be verified and used for management decisions',
      blocks: [
        { k: 'cards', cols: 4, items: [
          { head: true, tone: 'grey', title: 'After diagnostics', items: ['AS-IS process map', 'List of problems and supporting facts', 'Analysis of available data', 'Hypothesis register and TO-BE model'] },
          { head: true, tone: 'grey', title: 'After the PoC', items: ['Experimental prototype or test setup', 'Test method', 'Measurement results', 'Limitations and recommendations'] },
          { head: true, tone: 'grey', title: 'After the pilot', items: ['Operation report', 'KPI dynamics', 'Technical risk assessment', 'Financial model and rollout plan'] },
          { head: true, tone: 'grey', title: 'After rollout', items: ['A working system', 'Documentation and procedures', 'Staff instructions', 'Metric monitoring'] },
        ] },
        { k: 'row', cols: [
          [{ k: 'note', tone: 'orange', text: 'Acceptance criteria, timelines, scope of work and deliverables are agreed in advance for every stage.' }],
          [{ k: 'note', tone: 'ink', text: 'There is a documented result after every stage, and further investment is planned on the outcome of the previous test.' }],
        ] },
      ],
    },
    {
      layout: 'split',
      title: 'Dioxoid Digital stays with the production problem for the whole cycle',
      lead: 'From process research to technical testing, financial justification and rollout.',
      blocks: [
        { k: 'note', tone: 'ink', text: 'The project produces a process map, a hypothesis register, test results, a financial model and an implementation plan.' },
        { k: 'label', text: 'Our approach rests on 4 principles:' },
        { k: 'steps', items: [
          { label: '01', title: 'Evidence', text: 'Every hypothesis rests on facts, data or clearly stated assumptions.' },
          { label: '02', title: 'Measurability', text: 'Baseline metrics and success criteria are set before every test.' },
          { label: '03', title: 'Economic sense', text: 'Technical results are tied to costs, productivity and financial effect.' },
          { label: '04', title: 'Step by step', text: 'Moving from research to PoC, pilot and rollout depends on the results of the previous stage.' },
        ] },
        { k: 'note', tone: 'bar', text: 'The core product of Dioxoid Digital is the sequential testing of production hypotheses, with documented results and an assessment of whether rollout makes sense.' },
      ],
    },
    {
      title: 'How to start working together?',
      lead: 'You can start with a working meeting about one production process.',
      blocks: [
        { k: 'cards', cols: 4, items: [
          { num: '01', title: 'First meeting', text: 'We define the business goal, process boundaries, the people involved, available metrics, the state of the data and technical constraints.' },
          { num: '02', title: 'Commercial proposal', text: 'After the meeting we prepare a proposal with the scope of work, timeline, cost and completion criteria.' },
          { num: '03', title: 'First stage of work', text: 'Its outcome:', items: ['A description of the current process', 'A list of confirmed problems', 'A prioritised list of hypotheses'] },
          { num: '04', tone: 'ink', title: 'Next steps', text: 'We choose one hypothesis for technical testing and define its success criteria, data set, test plan and a preliminary financial model.' },
        ] },
        { k: 'note', tone: 'blue', center: true, text: 'The cost and timeline of further work are set after assessing the complexity of the task and the available resources.' },
        { k: 'contacts' },
      ],
    },
  ],
}

export function getPresentation(locale: Locale): Deck { return locale === 'ru' ? ru : en }
