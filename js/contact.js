import { $, photoGrid, nairobiNow } from './site.js';

photoGrid($('#pgrid'));

// hours table, with today's row highlighted (Nairobi time)
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const today = (nairobiNow().getDay() + 6) % 7;
$('#hrs').insertAdjacentHTML('beforeend', '<tbody>' + days.map((d, i) => `<tr${i === today ? ' class="today"' : ''}><td>${d}</td><td>${i === 6 ? '10:00am – 6:30pm' : '8:00am – 8:00pm'}</td></tr>`).join('') + '</tbody>');
