import Link from "next/link";
import LegalLayout from "@/components/LegalLayout";

export const metadata = {
  title: "고객 지원 - 두근사주",
  description:
    "두근사주 고객 지원 센터. 사용 방법, 결제·환불, 개인정보, 회원 탈퇴 등 자주 묻는 질문과 문의 안내.",
};

export default function SupportPage() {
  return (
    <LegalLayout title="고객 지원" updatedAt="2027년 1월 2일" altHref="/en/support">
      <p>
        두근사주를 이용해 주셔서 감사합니다. 궁금한 점이나 불편한 점이 있으면
        아래 안내를 확인하시거나 이메일로 문의해 주세요. 1인 개발자가 직접
        운영하므로 정성껏 답변드리겠습니다.
      </p>

      <h2>문의하기</h2>
      <ul>
        <li>
          <strong>이메일</strong>: richramsang@gmail.com
        </li>
        <li>
          <strong>응답 시간</strong>: 영업일 기준 1~3일 이내 (주말·공휴일 제외)
        </li>
        <li>
          <strong>원활한 처리를 위해 포함해 주세요</strong>: 사용 기기(예: iPhone
          15 / iOS 18), 앱 버전, 문제 상황 설명, 화면 캡처(가능한 경우)
        </li>
      </ul>

      <h2>자주 묻는 질문</h2>

      <h3>두근사주는 어떤 앱인가요?</h3>
      <p>
        두근사주는 썸 상대와의 대화를 분석해 답장을 도와주고, AI 도사가
        사주·관상을 바탕으로 고민을 들어주는 연애·운세 앱입니다. 모든 분석
        결과는 오락 및 참고 목적입니다.
      </p>

      <h3>두근 사주는 어떻게 사용하나요?</h3>
      <ol>
        <li>썸 상대와 나눈 대화 내용을 입력합니다.</li>
        <li>상대의 마음과 호감 신호 분석 결과를 확인합니다.</li>
        <li>상황에 맞는 추천 답장을 참고해 대화를 이어가세요.</li>
      </ol>
      <p>
        본인이 직접 주고받은 대화만 입력해 주세요. 타인의 대화를 무단으로
        업로드해서는 안 됩니다.
      </p>

      <h3>도사 채팅은 무엇인가요?</h3>
      <p>
        사주와 관상을 갖춘 AI 도사와 대화하듯 상담하는 기능입니다. 생년월일을
        입력하고 연애·진로·인간관계 등 고민을 보내면 사주를 바탕으로 답변해
        드립니다.
      </p>

      <h3>얼굴 사진은 안전하게 처리되나요?</h3>
      <p>
        네. 관상 분석을 위해 촬영·선택한 얼굴 사진은{" "}
        <strong>기기 안에서만 분석</strong>되며, <strong>원본 사진은 서버로
        전송되지 않습니다.</strong> 분석으로 산출된 관상 데이터만 서버로 전달되어
        결과 제공에 사용됩니다. 자세한 내용은{" "}
        <Link href="/privacy">개인정보처리방침</Link>을 참고해 주세요.
      </p>

      <h3>결제는 어떻게 하나요?</h3>
      <p>
        iPhone 앱은 <strong>Apple App Store</strong>, Android 앱은{" "}
        <strong>Google Play</strong> 인앱 결제를 통해 이루어집니다. 개발자는
        이용자의 카드번호 등 결제 정보를 직접 수집하거나 보관하지 않습니다. 결제
        내역은 Apple 계정의 구매 내역이나 Google Play의 주문 내역에서 확인하실
        수 있습니다.
      </p>

      <h3>환불받고 싶어요</h3>
      <p>
        결제한 스토어에서 직접 요청해 주세요.
      </p>
      <ul>
        <li>
          <strong>Google Play</strong>:{" "}
          <a href="https://play.google.com" target="_blank" rel="noopener noreferrer">
            play.google.com
          </a>{" "}
          접속 → 오른쪽 위 프로필 사진 → 결제 및 정기 결제 → 예산 및 주문 내역
          → 해당 주문의 문제 신고. 결제한 지 48시간이 지났다면 위 이메일로
          문의해 주세요.
        </li>
        <li>
          <strong>App Store</strong>:{" "}
          <a
            href="https://reportaproblem.apple.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            reportaproblem.apple.com
          </a>{" "}
          접속 → Apple 계정 로그인 → 해당 결제 항목 선택 → 환불 요청
        </li>
      </ul>
      <p>
        개발자 측 서비스 장애로 결제 후 결과를 정상적으로 받지 못하신 경우, 위
        이메일로 문의해 주시면 환불을 도와드립니다. 환불 정책의 자세한 내용은 <Link href="/terms">이용약관</Link>을 참고해 주세요.
      </p>

      <h3>구독을 해지하고 싶어요</h3>
      <p>앱을 지우는 것만으로는 구독이 해지되지 않습니다.</p>
      <ul>
        <li>
          <strong>Google Play</strong>:{" "}
          <a
            href="https://play.google.com/store/account/subscriptions"
            target="_blank"
            rel="noopener noreferrer"
          >
            play.google.com/store/account/subscriptions
          </a>{" "}
          접속 → 해당 구독 선택 → 정기 결제 취소
        </li>
        <li>
          <strong>App Store</strong>: 설정 → 본인 이름 → 구독 → 해당 구독 선택 →
          구독 취소
        </li>
      </ul>

      <h3>구매가 처리되지 않거나 결제했는데 이용권이 없어요</h3>
      <ul>
        <li>
          Google Play에서 결제한 지 48시간이 안 지났다면 위 «환불받고
          싶어요»의 순서대로 바로 환불을 요청해 주세요.
        </li>
        <li>
          48시간이 지났거나 환불되지 않았다면 결제 영수증(Apple이나 Google
          Play가 보낸 이메일)과 함께 위 이메일로 문의해 주세요.
        </li>
      </ul>

      <h3>계정을 삭제하고 싶어요</h3>
      <p>
        위 이메일로 요청해 주세요. 앱이 서버에 연결될 때는 앱 설정에서도 탈퇴할
        수 있습니다. 자세한 절차와 삭제되는 데이터 항목은{" "}
        <Link href="/account-deletion">회원 탈퇴 안내</Link> 페이지를 참고해
        주세요.
      </p>

      <h2>약관 및 정책</h2>
      <ul>
        <li>
          <Link href="/terms">이용약관</Link>
        </li>
        <li>
          <Link href="/privacy">개인정보처리방침</Link>
        </li>
        <li>
          <Link href="/messenger-terms">두근 사주 이용약관</Link>
        </li>
      </ul>

      <h2>운영 안내</h2>
      <p>
        본 서비스는 1인 개발자(한상덕)가 운영합니다. 문의에 최대한 빠르게
        답변드리려 노력하고 있으나, 상황에 따라 응답이 지연될 수 있는 점 양해
        부탁드립니다.
      </p>
    </LegalLayout>
  );
}
