import Dialog from './Dialog';

interface InfoDialogProps {
  open: boolean;
  onClose: () => void;
}

const ITEMS: { title: string; text: string }[] = [
  {
    title: '跟着第一反应走',
    text: '每题单选，点选后自动进入下一题；随时可以点“上一题”回去改选，改完会重新往后出题。',
  },
  {
    title: '每个人的卷子都不一样',
    text: '30 道动态题库，每局只抽 10 题。从第 2 题起，下一题会根据你的回答实时换卷；再测一次，还可能遇到没见过的名场面。',
  },
  {
    title: '看看你的舞魂人格',
    text: '结果结合六维性格画像，给出舞魂人格诊断与命定舞种。仅供娱乐，不评判舞技，舞种也没有高低。',
  },
  {
    title: '答案只留在你本机',
    text: '答题进度与上一次结果只保存在当前浏览器里，不会上传。右上角可以开关背景音乐。',
  },
];

export default function InfoDialog({ open, onClose }: InfoDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="测评说明"
      footer={
        <button type="button" className="btn btn-yellow btn-block" onClick={onClose}>
          知道了
        </button>
      }
    >
      <p className="info-lead">10 道舞室名场面，约 2 分钟，测出你的舞魂人格与本命舞种。</p>
      <ol className="info-list">
        {ITEMS.map((item, i) => (
          <li key={item.title}>
            <span className="info-no">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Dialog>
  );
}
