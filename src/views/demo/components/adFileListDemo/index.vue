<template>
  <!-- AdFileList 链接文件展示演示 -->
  <AdMainContent>
  <a-card
    title="AdFileList 链接文件展示"
    class="demo-card"
  >
    <div class="demo-section">
      <div class="demo-section-title">纯图片墙（无元信息，点击放大）</div>
      <AdFileList :list="imageDemoList" />
    </div>

    <div class="demo-section">
      <div class="demo-section-title">纯文件列表（内置渠道映射 dingtalk→钉钉 / contract→合同，展示模式无删除按钮）</div>
      <AdFileList :list="fileDemoList" />
    </div>

    <div class="demo-section">
      <div class="demo-section-title">图片 + 文件混合（统一文件列表行，图片显示缩略图）</div>
      <AdFileList :list="mixedDemoList" />
    </div>

    <div class="demo-section">
      <div class="demo-section-title">自定义 typeMap 覆盖 + actions 插槽扩展按钮</div>
      <AdFileList
        :list="customDemoList"
        :type-map="{ contract: '合同附件', dingtalk: '钉钉群' }"
      >
        <template #actions="{ item }">
          <a-link @click="onViewFileDemo(item)">详情</a-link>
        </template>
      </AdFileList>
    </div>

    <div class="demo-section">
      <div class="demo-section-title">空状态</div>
      <AdFileList :list="[]" />
    </div>
  </a-card>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * AdFileList 链接文件展示演示
 */
import type { AdFileItem } from '@/components/common';
import { AdFileList } from '@/components/common';
import '../../styles/demo.less';
import stillPngUrl from '../../assets/still.png?url';
import posterPngUrl from '../../assets/poster.png?url';
import bannerPngUrl from '../../assets/banner.png?url';
import sampleDocxUrl from '../../assets/sample.docx?url';
import sampleXlsxUrl from '../../assets/sample.xlsx?url';

defineOptions({ name: 'AdFileListDemo' });

/** 纯图片墙演示数据 */
const imageDemoList: AdFileItem[] = [
  { id: 1, fileName: '封面.jpg', url: posterPngUrl, fileSuffix: '.jpg' },
  { id: 2, fileName: '配图.png', url: stillPngUrl, fileSuffix: '.png' },
  { id: 3, fileName: '横幅.webp', url: bannerPngUrl, fileSuffix: '.webp' }
];

/** 纯文件列表演示数据（含元信息与渠道编码） */
const fileDemoList = ref<AdFileItem[]>([
  { id: 11, fileName: '合作协议终版.pdf', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileSuffix: '.pdf', fileSize: 2048576, uploaderName: '张三', uploadTime: '2026-08-01 14:22', type: 'contract' },
  { id: 12, fileName: '超长文件名称省略号展示效果验证.xlsx', url: sampleXlsxUrl, fileSuffix: '.xlsx', fileSize: 51200, uploaderName: '李四', uploadTime: '2026-08-02 09:10', type: 'dingtalk' },
  { id: 13, fileName: '未知类型文件.wps', url: sampleDocxUrl, fileSuffix: '.wps', fileSize: 1024, uploaderName: '王五', uploadTime: '2026-08-03 11:05', type: 'unknownCode' }
]);

/** 图片 + 文件混合演示数据 */
const mixedDemoList: AdFileItem[] = [
  ...imageDemoList.slice(0, 2),
  { id: 31, fileName: '项目说明书.pdf', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileSuffix: '.pdf', fileSize: 102400, uploaderName: '张三', uploadTime: '2026-08-01 14:22', type: 'contract' }
];

/** 自定义 typeMap + actions 插槽演示数据 */
const customDemoList: AdFileItem[] = [
  { id: 21, fileName: '合同扫描件.pdf', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', fileSuffix: '.pdf', fileSize: 102400, uploaderName: '赵六', uploadTime: '2026-08-04 16:40', type: 'contract' },
  { id: 22, fileName: '会议纪要.docx', url: sampleDocxUrl, fileSuffix: '.docx', fileSize: 30720, uploaderName: '赵六', uploadTime: '2026-08-04 17:12', type: 'dingtalk' }
];

/** actions 插槽扩展按钮演示 */
const onViewFileDemo = (item: AdFileItem) => {
  Message.info(`查看「${item.fileName}」详情（id: ${item.id}）`);
};
</script>
