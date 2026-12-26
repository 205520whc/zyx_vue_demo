<script setup lang="ts">
defineProps<{
  name: string
  age: number
  readings: { label: string; value: string; unit: string; flagged: boolean }[]
}>()

const routine = [
  ['血红蛋白', '136', 'g/L'],
  ['血小板计数', '213', '10⁹/L'],
  ['白细胞计数', '6.3', '10⁹/L'],
  ['红细胞计数', '4.5', '10¹²/L'],
]
</script>

<template>
  <view class="paper" aria-hidden="true">
    <view class="face">
      <view class="title">健康体检报告单</view>
      <view class="info">
        <view>
          <text>姓名　{{ name }}</text>
          <text>年龄　{{ age }} 岁</text>
          <text>科室　体检中心</text>
        </view>
        <view class="barcode" />
      </view>

      <view class="overview">
        <view v-for="n in 3" :key="n" class="detail-line" />
        <view class="divider" />
        <view v-for="n in 3" :key="n" class="detail-line" />
      </view>

      <view class="results">
        <view class="table-row table-title">
          <text>体检项目</text><text>结果</text><text>单位</text>
        </view>
        <view v-for="reading in readings" :key="reading.label" class="table-row">
          <text>{{ reading.label }}</text>
          <text>{{ reading.value }} {{ reading.flagged ? '↑' : '' }}</text>
          <text>{{ reading.unit }}</text>
        </view>
        <view class="table-row table-title">
          <text>血常规</text><text>结果</text><text>单位</text>
        </view>
        <view v-for="item in routine" :key="item[0]" class="table-row">
          <text>{{ item[0] }}</text><text>{{ item[1] }}</text><text>{{ item[2] }}</text>
        </view>
      </view>

      <view class="notes">
        <view class="detail-line" />
        <view class="detail-line" />
        <view class="detail-line" />
      </view>
      <view class="footer">正亦歆　家庭健康档案</view>
      <view class="stamp">演示样本</view>
      <view class="fold" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.paper {
  position: absolute;
  inset: 4.2% 5.5%;
  filter: drop-shadow(0 15rpx 18rpx #26364148);
  pointer-events: none;
  user-select: none;
}

// Lay out at twice the display size so device minimum font sizes don't break the tiny typesetting.
.face {
  position: relative;
  width: 200%;
  height: 200%;
  transform-origin: top left;
  transform: scale(.5);
  clip-path: polygon(0 0, calc(100% - 142rpx) 0, 100% 142rpx, 100% 100%, 0 100%);
  color: #52616b;
  font-size: 26rpx;
  line-height: 1.15;
  background:
    linear-gradient(84deg, #c8d1d859, transparent 8%, #fff6 47%, transparent),
    linear-gradient(130deg, #e8edf1, #f5f8fa 60%, #e3eaed);
}

.fold {
  position: absolute;
  top: 0;
  right: 0;
  width: 150rpx;
  height: 134rpx;
  border-bottom-left-radius: 14rpx;
  transform: skew(7deg, 5deg);
  background: linear-gradient(53deg, #c4cdd4, #f4f7f9 39%, #ced8df 59%);
  box-shadow: -7rpx 20rpx 31rpx #1a2a3844;
}

.title {
  position: absolute;
  top: 5%;
  width: 100%;
  text-align: center;
  font-size: 45rpx;
  letter-spacing: 5rpx;
  font-weight: 700;
  color: #899ba6;
}

.info, .overview, .results, .notes, .footer {
  position: absolute;
  left: 7.5%;
  right: 7.5%;
}

.info {
  top: 11%;
  height: 7.5%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #83919c;
  border-bottom: 4rpx solid #a9b6bf;
  text { display: block; }
}

.barcode {
  width: 28%;
  height: 60%;
  margin-right: 7%;
  background: repeating-linear-gradient(90deg,
    #8c9aa5 0 4rpx, transparent 4rpx 11rpx,
    #8c9aa5 11rpx 18rpx, transparent 18rpx 25rpx,
    #8c9aa5 25rpx 28rpx, transparent 28rpx 32rpx);
}

.overview, .notes, .results {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.overview {
  top: 20%;
  height: 12%;
}

.detail-line {
  width: 94%;
  height: 18rpx;
  max-height: 10%;
  background: linear-gradient(90deg,
    #c6d0d6 0 10%, transparent 10% 14%, #c6d0d6 14% 35%,
    transparent 35% 52%, #c6d0d6 52% 91%, transparent 91%);

  &:nth-child(2n) { width: 74%; }
  &:nth-child(3n) { width: 88%; }
}

.divider { border-top: 3rpx solid #bfcad1; }

.results {
  top: 33%;
  bottom: 27%;
  padding: 1% 0;
  border-top: 4rpx solid #9eacb5;
  border-bottom: 3rpx solid #bfcad1;
}

.table-row {
  display: flex;
  align-items: center;
  padding: 0 2%;
  text { width: 24%; }
  text:first-child { width: 41%; }
}

.table-title {
  padding: .5% 2%;
  color: #84949d;
  font-weight: 600;
  background: #dbe1e7;
}

.notes {
  top: 76%;
  height: 6%;
  .detail-line { max-height: 18%; background: #c6d0d6; }
  .detail-line:last-child { width: 38%; }
}

.footer {
  bottom: 8%;
  font-size: 25rpx;
  color: #8f9ea8;
}

.stamp {
  position: absolute;
  bottom: 4%;
  right: 13%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 184rpx;
  height: 184rpx;
  border: 6rpx double #ce756d;
  border-radius: 50%;
  color: #b85d53;
  font-size: 30rpx;
  font-weight: 600;
  opacity: .6;
  transform: rotate(-14deg);
}
</style>
