// Each project supplies the same starter wiring to the editor and the reference sketch.
const projectGroups=[
 ['Счётчики','seven','Общий катод на GND. Сегменты a…g подключены через отдельные резисторы 330 Ом к D3…D9 по порядку. digit(n) выводит цифру, segments(mask) задаёт биты от a до g.'],
 ['События и время','seven','Запоминайте фронт нажатия и время последнего события. Избегайте delay, когда нужно отслеживать кнопку.'],
 ['L298N','motor','Мост A использует ENA D3, IN1 D5, IN2 D6. motor(a) задаёт направление знаком и ШИМ модулем от 0 до 255.'],
 ['Два двигателя','motor','Мост B использует ENB D11, IN3 D9, IN4 D10. motor(a,b) управляет двумя каналами. Отрицательная команда задаёт реверс.'],
 ['Транзисторный ключ','npn','Модель NPN с общим эмиттером. База через 1 кОм к D3, коллектор через 240 Ом к 5 В. В насыщении VCE = 0,2 В. Средний ток коллектора равен 20 мА при полном заполнении. drive(v) задаёт ШИМ 0…255.'],
 ['Диодные цепи','diode','Анод через 430 Ом к D3, катод к D5. В прямом направлении падение 0,7 В, в обратном ток равен нулю. diode(a,b) задаёт уровни D3 и D5.'],
 ['Заряд и разряд','cap','D3 заряжает конденсатор 100 мкФ через 10 кОм. Постоянная времени 1 с. Значение analogRead(A1) от 0 до 1023 пропорционально напряжению. charge(on) переключает D3.'],
 ['SSD1306','oled','Экран 128×64. SDA на A4, SCL на A5. number(n) очищает экран, печатает число и вызывает display().'],
 ['Графика SSD1306','oled','Координаты от (0,0) в левом верхнем углу до (127,63). После рисования вызовите display.display(). Цвет 1 зажигает пиксель.'],
 ['Системы управления','motor','Входы D2 и A0 задают режим. Следите за границами диапазонов и храните состояние между вызовами loop().']
]
const projectRows=[
 [
 ['Обратный ход','Начните с 0. Каждую секунду делайте шаг по циклу 0, 9, 8, …, 1, 0. При удержании D2 идите в обратную сторону. Первую секунду удержания шаг каждые 500 мс, вторую каждые 250 мс, далее каждые 100 мс. При смене режима кнопки отсчёт интервала начинается заново.',`static int n=0, last=0, since=0;
static bool prev=false;
if(b!=prev){last=since=t; prev=b;}
int dt=!b?1000:t-since<1000?500:t-since<2000?250:100;
if(t-last>=dt){n=(n+(b?1:9))%10; last=t;}
digit(n);`],
 ['Секундомер','Показывайте последнюю цифру числа прошедших секунд.','digit(t/1000%10);'],
 ['Отсчёт','Начните с 9. Уменьшайте раз в секунду и остановитесь на нуле.','digit(max(0,9-t/1000));'],
 ['Маятник','Шаг 500 мс. Идите от 0 до 9 и обратно без повторения крайних цифр.','digit(9-abs(9-t/500%18));'],
 ['Чётные','Перебирайте 0, 2, 4, 6, 8 с периодом шага 750 мс. При нажатии прибавьте к цифре 1.','digit(t/750%5*2+b);'],
 ['Шкала','Разбейте весь диапазон A0 на десять долей. Покажите целую часть 10x / 1024.','digit(x*10/1024);'],
 ['Цифра и дополнение','Покажите последнюю цифру A0, при нажатии выведите её дополнение до 9.','digit(b?9-x%10:x%10);'],
 ['Внешний круг','Каждые 200 мс переключайте один горящий сегмент по кругу a,b,c,d,e,f.','segments(1<<(t/200%6));'],
 ['Сигнал паузы','Чередуйте цифру 8 и погашенный экран каждые 300 мс. Пока нажата кнопка, горит только g.','segments(b?64:t/300%2?0:127);'],
 ['Заполнение','Каждые 400 мс добавляйте сегмент от a до g. Начните с пустого экрана, после полного очистите и повторите.','segments((1<<(t/400%8))-1);']
 ],
 [
 ['Без автоповтора','Считайте нажатия D2 с нуля по модулю 10. Удержание считается один раз.','static int n=0; if(rise)n=(n+1)%10; digit(n);'],
 ['Сброс','Показывайте число секунд по модулю 10 с последнего нажатия или запуска.','static int start=0; if(rise)start=t; digit((t-start)/1000%10);'],
 ['Длительность','Во время нажатия покажите целые секунды удержания до 9. После отпускания оставьте результат до следующего нажатия.','static int start=0,n=0; if(rise)start=t; if(b||fall)n=min(9,(t-start)/1000); digit(n);'],
 ['Двойной клик','Каждая пара нажатий с интервалом до 400 мс включительно увеличивает счётчик на один по модулю 10. Пары не пересекаются.','static int last=-500,n=0; if(rise){if(t-last<=400){n=(n+1)%10; last=-500;}else last=t;} digit(n);'],
 ['Смена направления','С нуля прибавляйте 1 каждую секунду по модулю 10. Каждое нажатие меняет направление до следующего нажатия. Сначала обработайте кнопку.','static int n=0,d=1; if(rise)d=-d; if(t&&t%1000==0)n=(n+d)%10; digit(n);'],
 ['Память','При нажатии запомните целую часть x / 103 и показывайте до следующего нажатия. Начните с 0.','static int n=0; if(rise)n=x/103; digit(n);'],
 ['Реакция','До 3 с горит только g. С 3 с показывайте десятые доли секунды с момента старта отсчёта до 9. Первое нажатие после старта фиксирует результат.','static int n=-1; if(t<3000)segments(64); else {if(rise&&n<0)n=min(9,(t-3000)/100); digit(n<0?min(9,(t-3000)/100):n);}'],
 ['Блокировка','Считайте нажатия с нуля до 5. Все последующие игнорируйте.','static int n=0; if(rise&&n<5)n++; digit(n);'],
 ['Длинное нажатие','При отпускании после менее 1 с прибавляйте 1 к цифре по модулю 10, иначе сбрасывайте её. Начните с нуля.','static int n=0,start=0; if(rise)start=t; if(fall)n=t-start>=1000?0:(n+1)%10; digit(n);'],
 ['Таймер бездействия','После каждого нажатия или изменения A0 покажите 5. Раз в секунду уменьшайте до 0. При запуске тоже 5.','static int last=0,old=-1; if(rise||x!=old)last=t; old=x; digit(max(0,5-(t-last)/1000));']
 ],
 [
 ['Пуск','При нажатии подайте +180, иначе остановите мотор.','motor(b?180:0);'],
 ['Реверс','Обычно команда +150. Пока нажата D2, подавайте −150.','motor(b?-150:150);'],
 ['Газ','Управляйте скоростью вперёд по формуле x / 4 с отбрасыванием дробной части.','motor(x/4);'],
 ['Джойстик','При x от 480 до 544 стойте. Вне зоны команда (x−512)/2 с усечением к нулю и ограничением ±255.','motor(abs(x-512)<=32?0:constrain((x-512)/2,-255,255));'],
 ['Разгон','Начиная с 0 добавляйте 5 каждые 100 мс до 255.','motor(min(255,t/100*5));'],
 ['Выбег','Начните с +255, каждые 200 мс уменьшайте на 10 до нуля.','motor(max(0,255-t/200*10));'],
 ['Челнок','В каждом цикле 4 с двигайтесь 1,5 с с +200, стойте 0,5 с, затем 1,5 с с −200 и снова стойте.','int u=t%4000; motor(u<1500?200:u<2000?0:u<3500?-200:0);'],
 ['Ограничитель','При x ниже 100 стойте. Иначе подавайте x / 4, но не больше 180.','motor(x<100?0:min(180,x/4));'],
 ['Три передачи','При x ниже 300 команда 80, от 300 до 699 команда 160, далее 240. Нажатие останавливает мотор.','motor(b?0:x<300?80:x<700?160:240);'],
 ['Фиксация пуска','Нажатия поочерёдно включают и отключают тягу x / 4. При запуске мотор выключен.','static bool on=false; if(rise)on=!on; motor(on?x/4:0);']
 ],
 [
 ['Зеркальный ход','На A подайте x / 4, на B противоположное значение.','motor(x/4,-(x/4));'],
 ['Плавный поворот','Пока кнопка отпущена, обе команды 180. При нажатии уменьшите B до 60.','motor(180,b?60:180);'],
 ['Разворот','Чередуйте пары (160,−160) и (−160,160) каждые 2 с.','int v=t/2000%2?-160:160; motor(v,-v);'],
 ['Баланс тяги','A получает x / 4, сумма команд всегда 255.','motor(x/4,255-x/4);'],
 ['Раздельный запуск','Мотор A запускается с 1 с на +170, B с 2,5 с на +140.','motor(t>=1000?170:0,t>=2500?140:0);'],
 ['Змейка','Каждые 750 мс меняйте местами команды 80 и 200. Начните с A = 80.','int a=t/750%2?200:80; motor(a,280-a);'],
 ['Точная коррекция','Отнимите от 160 поправку (x−512)/8 для A и прибавьте для B. Деление к нулю.','int d=(x-512)/8; motor(160-d,160+d);'],
 ['Развилка','При x < 400 работает только B, при x > 600 только A. В середине работают оба. Команда движения +155.','motor(x<400?0:155,x>600?0:155);'],
 ['Квадрат','В каждом цикле 3 с первые 2,5 с обе команды 190, затем A = 130, B = −130. После четырёх циклов остановитесь.','if(t>=12000)motor(0,0); else if(t%3000<2500)motor(190,190); else motor(130,-130);'],
 ['Калибровка','A получает x / 4. Для B увеличьте A на 10 процентов, округлите вниз и ограничьте 255.','int a=x/4; motor(a,min(255,a*11/10));']
 ],
 [
 ['Ток покоя','Установите средний ток 4 мА через коллектор.','drive(51);'],
 ['Два тока','При нажатии задайте 16 мА, иначе 8 мА.','drive(b?204:102);'],
 ['Ток по шкале','Выберите ближайший снизу уровень ШИМ из x / 4. При x < 40 полностью закройте ключ.','drive(x<40?0:x/4);'],
 ['Мягкий старт','Увеличивайте ток на 4 мА каждую секунду с нуля до 20 мА.','drive(min(5,t/1000)*51);'],
 ['Защита нагрузки','При x выше 800 отключите ключ до следующего нажатия при x ≤ 800. Начальный ШИМ 153.','static bool trip=false; if(x>800)trip=true; else if(rise)trip=false; drive(trip?0:153);'],
 ['Импульс','Открывайте ключ полностью на 350 мс после каждого нажатия. Новое нажатие продлевает импульс.','static int end=0; if(rise)end=t+350; drive(t<end?255:0);'],
 ['Дежурный режим','Ток 12 мА первые 3 с с запуска или нажатия. Затем 4 мА до нового нажатия.','static int last=0; if(rise)last=t; drive(t-last<3000?153:51);'],
 ['Гистерезис','При x ≥ 700 полностью откройте ключ, при x ≤ 300 закройте. Между порогами храните состояние. Начните с закрытого.','static bool on=false; if(x>=700)on=true; if(x<=300)on=false; drive(on?255:0);'],
 ['Дыхание','За 2 с линейно увеличьте ШИМ от 0 до 250, за 2 с уменьшите обратно. Повторяйте. Округление вниз.','drive((2000-abs(2000-t%4000))/8);'],
 ['Пакет импульсов','После нажатия дайте три полных импульса по 100 мс с паузами по 100 мс. Новое нажатие начинает пакет заново.','static int start=-1000; if(rise)start=t; int u=t-start; drive(u<600&&u%200<100?255:0);']
 ],
 [
 ['Проводимость','Установите прямой ток 10 мА.','diode(1,0);'],
 ['Запирание','Подайте обратное напряжение на диод.','diode(0,1);'],
 ['Проверка полярности','При удержании включите прямое смещение, иначе обратное.','diode(b,!b);'],
 ['Полуволна','Первую половину каждой секунды подавайте прямое смещение, вторую обратное.','bool f=t%1000<500; diode(f,!f);'],
 ['Четыре состояния','По секунде перебирайте пары уровней анода и катода 00, 01, 10, 11.','int i=t/1000%4; diode(i/2,i%2);'],
 ['Пороговый тест','При x ниже 300 дайте обратное смещение, выше 700 прямое. В середине оба вывода LOW.','diode(x>700,x<300);'],
 ['Выпрямитель','В начале каждого периода 800 мс включайте прямое смещение на 200 мс. Остальное время оба LOW.','diode(t%800<200,0);'],
 ['Регулировка тока','Катод LOW. В каждом периоде 1000 мс держите анод HIGH первые x миллисекунд, но не больше 1000.','diode(t%1000<x,0);'],
 ['Память полярности','При каждом нажатии меняйте полярность. Изначально прямое смещение.','static bool f=true; if(rise)f=!f; diode(f,!f);'],
 ['Защитная пауза','Чередуйте прямое и обратное смещения каждую секунду с прямого. Первые 100 мс каждой секунды оба выхода LOW.','bool f=t/1000%2==0; diode(f&&t%1000>=100,!f&&t%1000>=100);']
 ],
 [
 ['Заряд','Заряжайте конденсатор 3 с, затем разряжайте.','charge(t<3000);'],
 ['Ручной заряд','Заряжайте только во время нажатия.','charge(b);'],
 ['Генератор','Чередуйте заряд и разряд по 1 с, начиная с заряда.','charge(t%2000<1000);'],
 ['Дозатор','Каждое нажатие открывает заряд на 500 мс с продлением.','static int end=0; if(rise)end=t+500; charge(t<end);'],
 ['Компаратор','Заряжайте, пока показание A1 меньше 512. Иначе разряжайте.','charge(analogRead(A1)<512);'],
 ['Следящий контур','Подайте HIGH, если A1 меньше A0, иначе LOW.','charge(analogRead(A1)<x);'],
 ['Триггер','Начните заряд. При A1 ≥ 800 начните разряд, при A1 ≤ 200 вернитесь к заряду.','static bool up=true; int v=analogRead(A1); if(v>=800)up=false; if(v<=200)up=true; charge(up);'],
 ['Однократный цикл','Зарядите до A1 ≥ 700, затем разряжайте без повторного запуска.','static bool done=false; if(analogRead(A1)>=700)done=true; charge(!done);'],
 ['Три постоянные','Заряжайте 3 с, затем разряжайте 1 с. При удержании D2 принудительно разряжайте без сдвига цикла.','charge(!b&&t%4000<3000);'],
 ['Переключаемая уставка','При удержании поддерживайте A1 около 750, иначе около 250. Заряд только ниже уставки.','charge(analogRead(A1)<(b?750:250));']
 ],
 [
 ['Вольтметр','Выведите напряжение A0 в мВ при опоре 5000 мВ. Округлите вниз.','number(x*5000L/1023);'],
 ['Проценты','Покажите процент от полного диапазона A0, округлённый до ближайшего целого.','number((x*100L+511)/1023);'],
 ['Пик','Показывайте максимальное показание A0 с запуска.','static int peak=0; peak=max(peak,x); number(peak);'],
 ['Минимум','Покажите минимальное показание A0 с запуска или последнего нажатия.','static int low=1023; low=rise?x:min(low,x); number(low);'],
 ['Отклонение','Покажите абсолютное расстояние от центра 512.','number(abs(x-512));'],
 ['Счётчик секунд','Выводите целые секунды работы. При удержании покажите миллисекунды.','number(b?t:t/1000);'],
 ['Цена деления','Разложите A0 на старшие восемь бит и младшие два. При нажатии показывайте младшие, иначе старшие.','number(b?x%4:x/4);'],
 ['Сумма цифр','Выводите сумму десятичных цифр показания A0.','int s=0; for(int a=x;a;a/=10)s+=a%10; number(s);'],
 ['Размах','Покажите разность максимального и минимального показаний A0 за всё время.','static int lo=1023,hi=0; lo=min(lo,x); hi=max(hi,x); number(hi-lo);'],
 ['Интервал','Покажите интервал в мс между двумя последними нажатиями. Пока их меньше двух, выводите 0.','static int last=-1,dt=0; if(rise){if(last>=0)dt=t-last;last=t;} number(dt);']
 ],
 [
 ['Курсор','Зажгите пиксель с координатами (x / 8, 32).','display.drawPixel(x/8,32,1);'],
 ['Линия','Нарисуйте вертикальную линию от y=0 до 63 в столбце x / 8.','display.drawLine(x/8,0,x/8,63,1);'],
 ['Полоса','Закрасьте прямоугольник с началом (0,24), высотой 16 и шириной x / 8.','display.fillRect(0,24,x/8,16,1);'],
 ['Уровень','От нижнего края вверх заполните столбик шириной 10 с левой координатой 59. Высота равна x / 16.','int h=x/16; display.fillRect(59,64-h,10,h,1);'],
 ['Прицел','Проведите две полные линии через экран. Вертикальная на x / 8, горизонтальная на y=31.','display.drawLine(x/8,0,x/8,63,1); display.drawLine(0,31,127,31,1);'],
 ['Бегущая точка','Каждые 100 мс сдвигайте точку по строке 10 вправо с возвратом в начало. Начните со столбца 0.','display.drawPixel(t/100%128,10,1);'],
 ['Шахматный угол','Закрасьте два квадрата 8×8. Один от (0,0), другой от (8,8). При нажатии поменяйте их строки местами.','display.fillRect(0,b?8:0,8,8,1); display.fillRect(8,b?0:8,8,8,1);'],
 ['Мигание','В первые 250 мс каждой секунды закрашивайте весь экран. Остальное время экран пуст.','if(t%1000<250)display.fillRect(0,0,128,64,1);'],
 ['Зеркало','На строке 30 зажгите два пикселя на расстоянии x / 16 от левого и правого краёв.','display.drawPixel(x/16,30,1); display.drawPixel(127-x/16,30,1);'],
 ['Рамка','Постройте контур шириной 80 и высотой 40 с верхним левым углом (24,12). Толщина один пиксель. При нажатии заполните его.','display.fillRect(24,12,80,40,1); if(!b)display.fillRect(25,13,78,38,0);']
 ],
 [
 ['Аварийный стоп','Оба мотора едут на 180. При нажатии остановите их. После отпускания выждите 1 с перед возобновлением.','static int start=0; if(fall)start=t+1000; int a=b||t<start?0:180; motor(a,a);'],
 ['Круиз','На каждом нажатии запоминайте скорость x / 4 для обоих моторов. Начните со стоянки.','static int v=0; if(rise)v=x/4; motor(v,v);'],
 ['Шлагбаум','После нажатия мотор A открывает створку на +160 в течение 2 с, ждёт 3 с и закрывает на −160 за 2 с. Новое нажатие перезапускает цикл. B выключен.','static int start=-8000; if(rise)start=t; int u=t-start; motor(u<2000?160:u>=5000&&u<7000?-160:0);'],
 ['Плавный реверс','Оба мотора стремятся к +200 при отпускании и −200 при удержании. С нуля каждые 100 мс делайте шаг 20 к цели.','static int v=0; if(t&&t%100==0)v=constrain(v+(b?-20:20),-200,200); motor(v,v);'],
 ['Маршрут','По кругу меняйте команды каждую секунду. Вперёд (150,150), влево (0,150), назад (−150,−150), вправо (150,0).','int a[]={150,0,-150,150},c[]={150,150,-150,0}; int i=t/1000%4; motor(a[i],c[i]);'],
 ['Стояночный тормоз','После удержания 1 с и дольше заблокируйте движение до следующего нажатия. В движении обе команды +140.','static int start=0; static bool lock=false; if(rise){start=t;lock=false;} if(b&&t-start>=1000)lock=true; motor(lock?0:140,lock?0:140);'],
 ['Слежение','При x ≤ 420 поверните на месте парой (−80,80), при x ≥ 600 парой (80,−80), в середине обе команды 180. При нажатии стойте.','int v=x<=420?-80:x>=600?80:0; if(b)motor(0,0); else if(v)motor(v,-v); else motor(180,180);'],
 ['Мягкий старт пары','После каждого нажатия начните разгон обоих моторов с нуля шагом 10 каждые 100 мс до 200. До первого нажатия стойте.','static int start=-1; if(rise)start=t; int v=start<0?0:min(200,(t-start)/100*10); motor(v,v);'],
 ['Подача детали','После первого нажатия A работает на 180 ровно 1 с, потом B на 120 ещё 2 с. Игнорируйте повторные нажатия до конца цикла.','static int start=-3000; if(rise&&t-start>=3000)start=t; int u=t-start; motor(u<1000?180:0,u>=1000&&u<3000?120:0);'],
 ['Защита от перегрузки','Пока x ≥ 800 непрерывно меньше 500 мс, оба мотора работают на 200. Через 500 мс перегрузки остановите и заблокируйте их. Сброс по нажатию при x < 800.','static int start=-1; static bool lock=false; if(x<800){start=-1;if(rise)lock=false;} else if(start<0)start=t; if(start>=0&&t-start>=500)lock=true; motor(lock?0:200,lock?0:200);']
 ]
]

function peripheralModel(kind,ports=kit[kind][3]){
 const [a,b,c,d,e,f]=ports
 const init=`for(int p : {${ports.filter(p=>p<14).join(',')}}) pinMode(p,OUTPUT);`
 if(kind==='seven')return {init,
  lib:`const int digitPins[]={${ports.join(',')}};
void segments(int v){for(int i=0;i<7;i++)digitalWrite(digitPins[i],v&(1<<i));}
void digit(int n){int a[]={63,6,91,79,102,109,125,7,127,111};segments(n>=0&&n<=9?a[n]:0);}`,
  read:'int m=0;for(int i=0;i<7;i++)m|=digitalRead(digitPins[i])<<i; return m;'
 }
 if(kind==='motor')return {init,
  lib:`void motor(int a,int b=0){
 digitalWrite(${b},a>0);digitalWrite(${c},a<0);analogWrite(${a},abs(a));
 digitalWrite(${d},b>0);digitalWrite(${e},b<0);analogWrite(${f},abs(b));
}`,
  read:`return (256+(digitalRead(${b})-digitalRead(${c}))*board::pwm[${a}])*512+256+(digitalRead(${d})-digitalRead(${e}))*board::pwm[${f}];`
 }
 if(kind==='npn')return {init,lib:`void drive(int v){analogWrite(${a},v);}`,read:`return board::pwm[${a}];`}
 if(kind==='diode')return {init,lib:`void diode(int a,int b){digitalWrite(${a},a);digitalWrite(${b},b);}`,read:`return digitalRead(${a})*2+digitalRead(${b});`}
 if(kind==='cap')return {init,lib:`void charge(bool on){digitalWrite(${a},on);}`,read:`return digitalRead(${a})*1024+board::adc[1];`}
 return oledModel
}
const oledModel={init:'display.begin(SSD1306_SWITCHCAPVCC,0x3C);',read:'return screenHash;',lib:`
constexpr int SSD1306_WHITE=1,SSD1306_BLACK=0,SSD1306_SWITCHCAPVCC=2,WHITE=1,BLACK=0;
int Wire,screenHash;
struct Adafruit_SSD1306{
 unsigned char px[8192]={};
 int x=0,y=0,size=1,color=1;
 Adafruit_SSD1306(int=128,int=64,int* =nullptr,int=-1){}
 bool begin(int,int){return true;}
 void setCursor(int a,int b){x=a;y=b;}
 void setTextSize(int n){size=constrain(n,1,8);}
 void setTextColor(int n){color=n;}
 void clearDisplay(){std::fill_n(px,8192,0);}
 void drawPixel(int a,int b,int c){if(a>=0&&a<128&&b>=0&&b<64)px[b*128+a]=!!c;}
 void fillRect(int a,int b,int w,int h,int c){
  for(int j=max(0,b);j<min(64,b+h);j++)for(int i=max(0,a);i<min(128,a+w);i++)drawPixel(i,j,c);
 }
 void drawLine(int a,int b,int u,int v,int c){
  int dx=abs(u-a),dy=-abs(v-b),e=dx+dy;
  for(int i=0;i<1024;i++){
   drawPixel(a,b,c);if(a==u&&b==v)break;
   int t=2*e;if(t>=dy){e+=dy;a+=a<u?1:-1;}if(t<=dx){e+=dx;b+=b<v?1:-1;}
  }
 }
 void drawRect(int a,int b,int w,int h,int c){
  fillRect(a,b,w,1,c);fillRect(a,b+h-1,w,1,c);fillRect(a,b,1,h,c);fillRect(a+w-1,b,1,h,c);
 }
 void print(const char* s){
  const int glyph[]={31599,11415,29671,29647,23497,31183,31215,29257,31727,31695};
  while(*s){
   int g=*s>='0'&&*s<='9'?glyph[*s-'0']:*s=='-'?448:0;
   for(int i=0;i<15;i++)if(g&(1<<(14-i)))fillRect(x+i%3*size,y+i/3*size,size,size,color);
   x+=4*size;s++;
  }
 }
 void print(long v){char s[24];snprintf(s,sizeof(s),"%ld",v);print(s);}
 void print(int v){print((long)v);}
 void display(){
  unsigned h=2166136261u;
  for(int i=0;i<8192;i++)h=(h^px[i])*16777619u;
  int next=h&0x7fffffff;
  if(board::live&&next!=screenHash){
   printf("\\035%d",next);
   for(int i=0;i<8192;){
    if(!px[i]){i++;continue;}
    int a=i;while(i<8192&&px[i])i++;
    printf(" %d %d",a,i-a);
   }
   printf("\\034");
  }
  screenHash=next;
 }
} display;
void number(int n){display.clearDisplay();display.setCursor(4,17);display.setTextSize(5);display.print(n);display.display();}`}
function electronicsProject(id){
 const group=Math.floor(id/10),[topic,kind,rule]=projectGroups[group]
 const [name,target,answer]=projectRows[group][id%10]
 const model=peripheralModel(kind),graphic=group===8
 const setup=`void setup(){
  pinMode(2,INPUT_PULLUP);
  ${model.init}
}

void loop(){`
 const header=`
  int t=millis(), x=analogRead(A0);
  bool b=!digitalRead(2);
  static bool prevButton=false;
  bool rise=b&&!prevButton;
  bool fall=!b&&prevButton;
  prevButton=b;
  ${graphic?'display.clearDisplay();\n  ':''}`
 const end=(graphic?'\n  display.display();':'')+'\n}'
 const before=setup+header
 const loopBody=answer.replaceAll('\n','\n  ')+(graphic?'\n  display.display();':'')
 const hint=group===1?projectGroups[0][2]:group===3||group===9?projectGroups[2][2]+' '+projectGroups[3][2]:rule
 return {id,group,name,kind,model,topic,loopBody:header+loopBody,pins:[2,14],project:true,level:id===0?3:group<4&&id%10<5?2:3,
  target,help:hint+' t — миллисекунды, x — A0, b — удержание D2, rise и fall — нажатие и отпускание. Шаг 50 мс. Целочисленное деление отбрасывает дробную часть.',
  sketch:before+loopBody+'\n}',starter:before+'// Ваш код'+end}
}
function projectQuestion(id){
 const c=electronicsProject(id)
 return {n:19+c.group,hint:c.name,level:c.level,p:escapeText(c.target)+`<details><summary>Подключение и функции</summary>${c.help}</details>`,r:c.help,a:c.sketch,sketch:c}
}
function projectMenu(group){
 rememberScreen()
 page('Практикум',projectGroups.map(([title],i)=>{
  if(group!==undefined&&group!==i)return ''
  return `<h2>${title}</h2>`+projectRows[i].map(([name],j)=>{
   const id=i*10+j
   return `<button class="row" onclick="start(${19+i},'project${id}',[${19+i}])"><small>${id+1}</small>${name} ${difficultyStars(electronicsProject(id).level)}${icon('arrow')}</button>`
  }).join('')
 }).join(''))
}
function electricalTask(level=1){
 const v=pick([3,5,9,12]),r=pick([100,200,250,500,1000]),m=pick([5,10,15,20]),k=pick([2,3,4]),seconds=rnd(1,8)
 const rows=[
  [`Через ${r} Ом подали ${v} В. Найдите ток в мА.`,1000*v/r,'I = U / R. Переведите амперы в миллиамперы.'],
  [`На резисторе ${r} Ом ток ${m} мА. Напряжение в В?`,r*m/1000,'U = IR. Переведите мА в А.'],
  [`Какое сопротивление в омах при ${v} В даст ${m} мА?`,1000*v/m,'R = U / I.'],
  [`При ${m} мА за ${seconds} с какой заряд пройдёт в мКл?`,m*seconds,'Q = It.'],
  [`Два последовательных резистора ${r} и ${r*k} Ом подключены к ${v} В. Ток в мА?`,1000*v/(r*(1+k)),'Сложите сопротивления до деления напряжения.'],
  [`Параллельно включены ${k} ветви по ${r} Ом. Напряжение ${v} В. Суммарный ток в мА?`,k*1000*v/r,'Токи одинаковых ветвей складываются.'],
  [`Источник ${v} В, падение на диоде 0,7 В, резистор ${r} Ом. Прямой ток в мА?`,(v-0.7)*1000/r,'I = (U − 0,7) / R.'],
  [`Потребитель при ${v} В берёт ${m} мА. Мощность в мВт?`,v*m,'P = UI.'],
  [`Ток коллектора ${m*k} мА при коэффициенте усиления ${k*10} в активном режиме. Ток базы в мА?`,m/10,'Разделите ток коллектора на коэффициент усиления.'],
  [`За ${seconds} с напряжение на ёмкости ${r} мкФ линейно выросло на ${v} В. Ток в мкА?`,r*v/seconds,'I = C ΔU / Δt.'],
  [`В цепи 5 В последовательно стоят светодиод с падением 2 В и резистор ${r} Ом. ШИМ ${k*20}%. Найдите средний ток в мА.`,3000/r*k/5,'Умножьте ток включённой цепи на долю времени включения.'],
  [`К источнику ${v} В подключены параллельно ${r} Ом и ${r*k} Ом. Общий ток в мА?`,1000*v*(1+1/k)/r,'Найдите ток каждой ветви и сложите.']
 ]
 const [p,a,rationale]=pick(rows.slice(4*(level-1),4*level)),result=String(+a.toFixed(2))
 return {n:29,level,hint:'Ток и цепи',p:p+' Если нужно, округлите до сотых.',a:result,r:rationale+' Ответ '+result+'.',numeric:true}
}
for(const [i,[name,,rule]] of projectGroups.entries()){
 courses.arduino.push([name,'',rule,()=>projectQuestion(i*10+rnd(0,9))])
 guides.arduino.push('Составьте таблицу состояний по времени и входам.|Отдельно проверьте границы интервалов, нажатие и отпускание.')
}
courses.arduino.push(['Ток и цепи','','Сила тока I = U / R. В ампере 1000 мА. Мощность P = UI.',()=>electricalTask(2)])
guides.arduino.push('Приведите величины к согласованным единицам и решите уравнение.|Проверьте, в каких единицах требуется ответ.')


function scenarioCases(){
 const held=[[1050,512,1],[4400,512,0],[7200,900,1],[7350,900,0]]
 const clicks=[100,200,350,450,900,1000,1400,1500,2000,3100,3800,4100,4200,4300,8000,9900]
 const sweep=[0,39,40,99,100,249,250,299,300,399,400,420,421,479,480,511,512,544,545,599,600,601,699,700,701,799,800,801,1023]
 return [[0,0,[]],[1023,1,[]],[512,0,held],[799,0,clicks.map((t,i)=>[t,i*63,1-i%2])],[0,0,sweep.map((x,i)=>[100+i*300,x,0])],[1023,0,[[750,450,1],[1500,10,0],[2400,999,1],[6000,0,0],[6100,100,1],[6300,120,0]]]].map(([x,b,events])=>[x,0,0,b,0,0,0,events.length,...events.flat()])
}
function compareProject(actual,reference,inputs,c){
 let i=0,j=0
 for(let t=0;t<=20000;t+=50){
  while(actual[i+1]?.[0]<=t)i++
  while(reference[j+1]?.[0]<=t)j++
  if(actual[i][1]!==reference[j][1]){
   let x=inputs[0],b=inputs[3]
   for(let k=8;k<inputs.length&&inputs[k]<=t;k+=3){x=inputs[k+1];b=inputs[k+2]}
   return `${t} мс. A0 = ${x}. D2 ${b?'нажата':'отпущена'}. `+(c.kind==='oled'?'Изображение отличается.':`Ожидалось ${projectReading(c,reference[j][1])}, получено ${projectReading(c,actual[i][1])}.`)
  }
 }
 return ''
}
function projectReading(c,v){
 switch(c.kind){
  case 'seven':{
   const n=[63,6,91,79,102,109,125,7,127,111].indexOf(v)
   return n<0?('abcdefg'.split('').filter((_,i)=>v>>i&1).join('')||'погашено'):String(n)
  }
  case 'motor':return `A ${(v>>9)-256}　B ${v%512-256}`
  case 'npn':return `${+(20*v/255).toFixed(2)} мА`
  case 'diode':return ['LOW LOW　0 мА','LOW HIGH　0 мА','HIGH LOW　10 мА','HIGH HIGH　0 мА'][v]
  case 'cap':return `${v>=1024?'HIGH':'LOW'}　${(5*(v%1024)/1023).toFixed(2)} В`
  default:return ''
 }
}
function projectDiagram(c){
 const port=i=>{
  const p=(c.ports||kit[c.kind][3])[i]
  return (pinGroups.led.includes(p)?'~':'')+pinLabel(p)
 }
 let content
 const wires=(pins,x,y,gap)=>pins.map(([a,b],i)=>`<g transform="translate(0 ${y+i*gap})"><text x="12" y="4">${a}</text><path d="M56 0H${x}"/><circle cx="56" r="3" fill="#faf9f5"/><text x="${x+6}" y="4">${b}</text></g>`).join('')
 if(c.kind==='seven'){
  content=`<rect x="177" y="6" width="103" height="154" rx="12" fill="#242421"/>
  ${wires('abcdefg'.split('').map((l,i)=>[port(i),l]),135,14,19)}
  <text x="66" y="156">7 × 330 Ω</text><text x="285" y="151">GND</text><path d="M270 132H304V138"/>
  ${['M206 24h45','M257 30v46','M257 88v46','M206 140h45','M200 88v46','M200 30v46','M206 82h45'].map(d=>`<path class="segment" stroke="#573836" stroke-width="9" d="${d}"/>`).join('')}`
 }else if(c.kind==='motor'){
  content=`<rect x="82" y="6" width="110" height="154" rx="12" fill="#ffb5a2"/>
  ${wires([0,1,2,5,3,4].map(i=>[port(i),socketLabels.motor.split(' ')[i]]),84,21,21)}
  <text x="91" y="149">Vs　5V　GND</text>
  ${[39,114].map((y,i)=>`<g transform="translate(0 ${y})"><path d="M188 -12h50m-50 24h50"/><text x="144" y="-8">OUT${1+i*2}</text><text x="144" y="16">OUT${2+i*2}</text><g transform="translate(260 0)"><circle r="28" fill="#cfe6fc"/><g class="wheel"><path d="M-21 0h42M0 -21v42" stroke-width="5"/><circle cx="18" r="4" fill="#242421"/></g></g><text x="303" y="4">${i?'B':'A'}</text></g>`).join('')}`
 }else if(c.kind==='oled'){
  content=`<rect x="131" y="8" width="192" height="148" rx="14" fill="#bcb1f8"/>${wires([['A4','SDA'],['A5','SCL'],['3V3','VCC'],['GND','GND']],80,36,31)}
  <foreignObject x="141" y="37" width="172" height="86"><canvas xmlns="http://www.w3.org/1999/xhtml" width="128" height="64" style="width:100%;height:100%;image-rendering:pixelated;background:#142534"></canvas></foreignObject>`
 }else if(c.kind==='npn'){
  content=`<text x="12" y="87">${port(0)}</text><path d="M40 82h114m0-31v62m0-44 42-29h40m-82 57 42 29v15"/><path d="M182 124l13 1-6-12Z" fill="#242421"/><circle cx="168" cy="82" r="43"/>
  <rect x="60" y="74" width="38" height="16" fill="white"/><text x="57" y="62">1 кΩ</text>
  <rect x="236" y="32" width="40" height="16" fill="white"/><text x="231" y="21">240 Ω</text><path d="M276 40h16"/><text x="300" y="45">5V</text><text x="177" y="155">GND</text><text x="135" y="75">B</text><text x="190" y="30">C</text><text x="209" y="128">E</text><circle class="flow" cx="222" cy="40" r="6" fill="white"/>`
 }else{
  const cap=c.kind==='cap'
  content=`<text x="10" y="85">${port(0)}</text><path d="M40 80h40m44 0h72m22 0h65"/><rect x="80" y="72" width="44" height="16" fill="white"/>
  <text x="75" y="59">${cap?'10 кΩ':'430 Ω'}</text><text x="290" y="85">${cap?'GND':port(1)}</text>
  ${cap?'<path d="M196 58v44m22-44v44m-58-22V42"/><text x="150" y="32">A1</text><text x="176" y="126">100 мкФ</text><rect x="198" y="60" width="18" height="40" class="flow" fill="#5c98ea" stroke="none"/>':'<path d="M196 60v40l22-20Z" class="flow" fill="white"/><path d="M218 60v40"/><text x="184" y="49">A</text><text x="218" y="49">K</text>'}`
 }
 return `<svg class="board peripheral" viewBox="0 0 340 166" aria-label="${c.topic}"><g stroke="#242421" stroke-width="2.3" fill="none">${content}</g></svg>`
}
function showPeripheral(host,c,v,t,images){
 const svg=host.querySelector('.peripheral')
 if(c.kind==='seven')svg.querySelectorAll('.segment').forEach((el,i)=>el.setAttribute('stroke',v>>i&1?'#ff746d':'#573836'))
 else if(c.kind==='motor'){
  const speed=[(v>>9)-256,v%512-256]
  svg.querySelectorAll('.wheel').forEach((el,i)=>{
   const angle=(Number(el.dataset.rotation)||0)+speed[i]*(t-(+el.dataset.t||0))/250
   el.dataset.rotation=angle%360;el.dataset.t=t
   el.setAttribute('transform','rotate('+angle+')')
  })
 }else if(c.kind==='oled'){
  const canvas=svg.querySelector('canvas'),ctx=canvas.getContext('2d')
  if(canvas.dataset.img!==String(v)){
   canvas.dataset.img=v
   ctx.clearRect(0,0,128,64);ctx.fillStyle='#abfbff'
   const runs=images.get(v)||[]
   for(let i=0;i<runs.length;i+=2){
    for(let k=runs[i];k<Math.min(8192,runs[i]+runs[i+1]);k++)ctx.fillRect(k%128,k>>7,1,1)
   }
  }
 }else{
  const flow=svg.querySelector('.flow')
  if(c.kind==='cap')flow.setAttribute('height',40*(v%1024)/1023)
  else flow.setAttribute('fill',(c.kind==='npn'?v>0:v===2)?'#36c680':'white')
 }
}
