
import React from 'react';
import { StudentSubmission } from '../types';

interface TeacherDashboardProps {
  submissions: StudentSubmission[];
  onBack: () => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ submissions, onBack }) => {

  const exportData = (format: 'txt' | 'pdf') => {
    if (format === 'txt') {
        let content = "تقرير نتائج الطلاب\n====================\n\n";
        submissions.forEach((sub, index) => {
            content += `الطالب ${index + 1}:\n`;
            content += `  الاسم: ${sub.student.name}\n`;
            content += `  الصف: ${sub.student.class}\n`;
            content += `  الشعبة: ${sub.student.section}\n`;
            content += `  المدرسة: ${sub.student.school}\n`;
            content += `  الدرجة: ${sub.score} / ${sub.totalQuestions}\n\n`;
        });
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'student_results.txt';
        a.click();
        URL.revokeObjectURL(url);
    } else if (format === 'pdf') {
        // PDF generation is complex client-side, this will use browser's print to PDF
        const printWindow = window.open('', '_blank');
        if(printWindow) {
            printWindow.document.write('<html><head><title>نتائج الطلاب</title>');
            printWindow.document.write('<style>body{font-family: sans-serif; direction: rtl;} table{width: 100%; border-collapse: collapse;} th, td{border: 1px solid #ddd; padding: 8px; text-align: right;} th{background-color: #f2f2f2;}</style>');
            printWindow.document.write('</head><body>');
            printWindow.document.write('<h1>نتائج الطلاب</h1>');
            printWindow.document.write(document.getElementById('results-table-container')?.innerHTML || '');
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.print();
        }
    }
  };

  const copyData = () => {
    const tableEl = document.getElementById('results-table');
    if (tableEl) {
        navigator.clipboard.writeText(tableEl.innerText).then(() => alert("تم نسخ البيانات بنجاح!"))
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#3498db]">لوحة نتائج الطلاب</h2>
        <button onClick={onBack} className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 py-2 px-4 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
            العودة
        </button>
      </div>
      
      {submissions.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400 py-10">لم يقم أي طالب بتقديم الاختبار بعد.</p>
      ) : (
        <>
        <div className="flex justify-end gap-3 mb-4">
            <button onClick={copyData} className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700">نسخ</button>
            <button onClick={() => exportData('txt')} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">تصدير TXT</button>
            <button onClick={() => exportData('pdf')} className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600">تصدير PDF</button>
        </div>
        <div id="results-table-container" className="overflow-x-auto">
          <table id="results-table" className="w-full text-sm text-right text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">الاسم</th>
                <th scope="col" className="px-6 py-3">الصف</th>
                <th scope="col" className="px-6 py-3">الشعبة</th>
                <th scope="col" className="px-6 py-3">المدرسة</th>
                <th scope="col" className="px-6 py-3">الدرجة المستحقة</th>
                <th scope="col" className="px-6 py-3">النسبة المئوية</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((sub, index) => (
                <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                    {sub.student.name}
                  </th>
                  <td className="px-6 py-4">{sub.student.class}</td>
                  <td className="px-6 py-4">{sub.student.section}</td>
                  <td className="px-6 py-4">{sub.student.school}</td>
                  <td className="px-6 py-4 font-bold">{sub.score} / {sub.totalQuestions}</td>
                  <td className="px-6 py-4 font-bold text-[#3498db]">{((sub.score / sub.totalQuestions) * 100).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
};

export default TeacherDashboard;
