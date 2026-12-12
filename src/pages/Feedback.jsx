import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import styled from "styled-components";
import MapleContainer, {
  MapleContainerBody,
} from "../components/common/mapleContainer/MapleContainer";

const CATEGORIES = { suggestion: "기능 건의", question: "기타 문의" };
const emptyForm = () => ({
  category: "suggestion",
  title: "",
  message: "",
  consent: false,
});

export const Feedback = () => {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const requestRef = useRef(null);
  const controllerRef = useRef(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => controllerRef.current?.abort();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
    requestRef.current = null;
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sendingRef.current) return;
    if (!form.title.trim() || form.message.trim().length < 10) {
      setError("제목과 10자 이상의 내용을 입력해주세요.");
      return;
    }

    // 같은 내용의 재시도에는 같은 접수 번호와 본문을 사용함
    if (!requestRef.current) {
      requestRef.current = {
        id: window.crypto.randomUUID(),
        payload: { ...form },
      };
    }
    const request = requestRef.current;
    const controller = new AbortController();
    controllerRef.current = controller;
    sendingRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const response = await axios.post("/api/feedback", request.payload, {
        headers: { "Idempotency-Key": request.id },
        signal: controller.signal,
        timeout: 15000,
      });
      if (response.data?.requestId !== request.id)
        throw new Error("Invalid receipt");
      setReceipt(response.data.requestId);
    } catch (failure) {
      if (!controller.signal.aborted) {
        const message = failure.response?.data?.error;
        setError(
          typeof message === "string"
            ? message
            : "접수 결과를 확인하지 못했습니다. 작성한 내용은 유지되니 다시 시도해주세요.",
        );
      }
    } finally {
      sendingRef.current = false;
      if (!controller.signal.aborted) setSubmitting(false);
    }
  };

  return (
    <Page>
      <Helmet>
        <title>건의·제보 - 메짱</title>
      </Helmet>
      <MapleContainer title="FEEDBACK">
        <Body $divided>
          <Intro>
            <h1>건의·제보</h1>
            <p>더 나은 메짱을 위한 아이디어나 발견한 문제를 알려주세요.</p>
          </Intro>
          {receipt ? (
            <Success role="status">
              <h2>문의가 접수되었습니다.</h2>
              <p>보내주신 내용을 확인하고 서비스 개선에 참고하겠습니다.</p>
              <small>접수 번호: {receipt}</small>
              <Button
                type="button"
                onClick={() => {
                  setForm(emptyForm());
                  setReceipt("");
                  requestRef.current = null;
                }}
              >
                새 문의 작성
              </Button>
            </Success>
          ) : (
            <form onSubmit={handleSubmit}>
              <Fields disabled={submitting}>
                <Legend>문의 작성</Legend>
                <CategoryGroup>
                  <legend>
                    분류 <Required>필수</Required>
                  </legend>
                  {Object.entries(CATEGORIES).map(([value, label]) => (
                    <Category key={value} $selected={form.category === value}>
                      <input
                        type="radio"
                        name="category"
                        value={value}
                        checked={form.category === value}
                        onChange={handleChange}
                      />
                      {label}
                    </Category>
                  ))}
                </CategoryGroup>
                <Field>
                  제목 <Required>필수</Required>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    maxLength={80}
                    placeholder="어떤 내용을 전하고 싶으신가요?"
                  />
                </Field>
                <Field>
                  내용 <Required>필수</Required>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    minLength={10}
                    maxLength={3000}
                    rows={6}
                    placeholder={"궁금한 점이나 전하고 싶은 내용을 적어주세요."}
                  />
                  <Hint>{form.message.length} / 3000자 · 최소 10자</Hint>
                </Field>
                <Notice>
                  <p>
                    문의 분류·제목·내용과 접수 번호·시각은 문의 확인과 서비스
                    개선을 위해 Discord의 운영자 전용 비공개 채널로
                    전달·보관됩니다.{" "}
                  </p>
                  <p>
                    문의자의 IP는 Discord에 전달하지 않고 서버에서 10분간 접수
                    횟수 제한에만 사용합니다.
                  </p>
                  <p>
                    비밀번호나 주민등록번호 등 민감한 정보는 적지 마세요.{" "}
                    <Link to="/privacy">개인정보 처리방침</Link>
                  </p>
                </Notice>
                <Check>
                  <input
                    name="consent"
                    type="checkbox"
                    checked={form.consent}
                    onChange={handleChange}
                    required
                  />
                  문의 처리에 필요한 정보 전달 안내를 확인했습니다.{" "}
                  <Required>필수</Required>
                </Check>
              </Fields>
              {error && <ErrorMessage role="alert">{error}</ErrorMessage>}
              <Button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
              >
                {submitting ? "접수 중…" : "문의 보내기"}
              </Button>
              <Hint>전송에 실패해도 작성한 내용은 그대로 유지됩니다.</Hint>
            </form>
          )}
        </Body>
      </MapleContainer>
    </Page>
  );
};

const Page = styled.main`
  width: min(760px, 92%);
  margin: 40px auto;
  min-width: 0;
`;
const Body = styled(MapleContainerBody)`
  padding: 22px;
  font-size: 14px;
  line-height: 1.6;
`;
const Intro = styled.div`
  margin-bottom: 24px;
  h1 {
    margin: 0 0 6px;
    font-size: clamp(20px, 3vw, 26px);
    color: #e9f2f6;
  }
  p {
    margin: 0;
    color: #c0ced7;
  }
`;
const Fields = styled.fieldset`
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
  &:disabled {
    opacity: 0.7;
  }
`;
const Legend = styled.legend`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
`;
const CategoryGroup = styled.fieldset`
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  legend {
    margin-bottom: 6px;
  }
`;
const Category = styled.label`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border: 1px solid ${({ $selected }) => ($selected ? "#79cbd4" : "#617580")};
  background: ${({ $selected }) => ($selected ? "#345b66" : "#34434d")};
  border-radius: 6px;
  cursor: pointer;
  input {
    margin: 0;
    accent-color: #5bc7d6;
  }
`;
const Field = styled.label`
  display: block;
  min-width: 0;
  color: #e2ecf2;
  input,
  textarea {
    display: block;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    margin-top: 6px;
    padding: 10px 12px;
    border: 1px solid #617580;
    border-radius: 6px;
    background: #26343e;
    color: #f3f7fa;
    font: inherit;
    &::placeholder {
      color: #98aab7;
    }
    &:focus-visible {
      outline: 2px solid #79cbd4;
      outline-offset: 2px;
    }
  }
  textarea {
    resize: vertical;
  }
  @media (max-width: 580px) {
    input,
    textarea {
      font-size: 16px;
    }
  }
`;
const Optional = styled.span`
  margin-left: 5px;
  font-size: 12px;
  color: #a5b8c5;
`;
const Required = styled(Optional)`
  color: #b3e2e5;
`;
const Hint = styled.p`
  margin: 6px 0 0;
  font-size: 12px;
  color: #adbfcb;
`;
const Check = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #c9d8e2;
  input {
    flex-shrink: 0;
    margin-top: 5px;
    accent-color: #5bc7d6;
  }
`;
const Notice = styled.div`
  border-top: 1px solid #526570;
  padding-top: 14px;
  color: #b9cbd6;
  font-size: 12px;
  p {
    margin: 0 0 5px;
  }
  a {
    color: #a7dfe6;
    text-underline-offset: 3px;
  }
`;
const Button = styled.button`
  padding: 10px 20px;
  min-height: 42px;
  margin-top: 20px;
  border: 1px solid #74d6e2;
  border-radius: 6px;
  background: linear-gradient(#31acc2, #227e94);
  color: #fff;
  font: inherit;
  cursor: pointer;
  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;
const ErrorMessage = styled.p`
  color: #ffc1bd;
  margin: 16px 0 0;
`;
const Success = styled.div`
  h2 {
    font-size: 20px;
    color: #b5eee6;
  }
  p {
    color: #d2e0e8;
  }
  small {
    display: block;
    overflow-wrap: anywhere;
    color: #b9cbd6;
  }
`;
