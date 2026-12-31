import styled from "styled-components";

export const RelativeWrapper = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
`;

export const AdminActions = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.spacing(1)};
  right: ${({ theme }) => theme.spacing(1)};
`;

export const MetaInfo = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.colors.ui.textMain};
  font-weight: bold;
  margin-bottom: ${({ theme }) => theme.spacing(4)};
`;

/** The minimum height fits the button, so that nothing moves when the result fields replace it */
export const ActionRow = styled.div`
  display: flex;
  align-items: flex-end;
  min-height: 94px;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    min-height: 142px;
  }
  justify-content: center;
  width: 100%;
  max-width: 800px;
  margin: 0 auto ${({ theme }) => theme.spacing(3)};
  padding: 0 ${({ theme }) => theme.spacing(1)};
  box-sizing: border-box;
`;

export const AnimalGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing(4)};
  width: 100%;
`;

export const ResultFields = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing(1)} ${({ theme }) => theme.spacing(3)};
  max-width: 100%;
  padding: ${({ theme }) => theme.spacing(1)} ${({ theme }) => theme.spacing(2)};
  background: ${({ theme }) => theme.colors.ui.white};
  border: 1px solid ${({ theme }) => theme.colors.ui.border};
  border-radius: ${({ theme }) => theme.borderRadius.main};
  box-shadow: ${({ theme }) => theme.shadows.boxShadow};
`;

export const ResultField = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(1)};
  font-weight: 600;

  > div {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.spacing(1)};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
`;

export const ResultInput = styled.input`
  width: 88px;
  padding: 6px 10px;
  border: 1px solid ${({ theme }) => theme.colors.primary["100"]};
  border-radius: 8px;
  font-family: inherit;
  font-size: 1rem;
  text-align: right;
  background: ${({ theme }) => theme.colors.white["300"]};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary["500"]};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.colors.primary["50"]};
  }
`;

export const SaveButton = styled.button`
  padding: 8px 20px;
  border-radius: 8px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.ui.white};
  background: ${({ theme }) => theme.colors.primary["500"]};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primary["600"]};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    flex-basis: 100%;
  }
`;

/** Checkbox with the two cards of one animal */
export const AnimalRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing(1)};
`;

export const SelectCheckbox = styled.input`
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  margin-top: 30px;
  accent-color: ${({ theme }) => theme.colors.primary["500"]};
  cursor: pointer;
`;

/** Points card and missing pieces card of one animal, side by side on wide screens */
export const CardPair = styled.div`
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: stretch;
  gap: ${({ theme }) => theme.spacing(2)};

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const AnimalCard = styled.div<{ $selected?: boolean }>`
  min-width: 0;
  background: ${({ theme }) => theme.colors.ui.white};
  border-radius: ${({ theme }) => theme.borderRadius.main};
  border: 1px solid
    ${({ theme, $selected }) => ($selected ? theme.colors.accent.main : theme.colors.ui.border)};
  overflow: hidden;
  box-shadow: ${({ theme, $selected }) =>
    $selected ? `0 0 0 1px ${theme.colors.accent.main}` : theme.shadows.boxShadow};
`;

export const AnimalHeader = styled.div`
  background: ${({ theme }) => theme.colors.ui.whiteSoft};
  padding: ${({ theme }) => theme.spacing(2)};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
  border-bottom: 2px solid ${({ theme }) => theme.colors.primary["100"]};
`;

export const TitleGroup = styled.div`
  min-width: 0;
  overflow-wrap: anywhere;

  h3 {
    margin: 0;
    font-size: 1.1rem;
    color: ${({ theme }) => theme.colors.ui.textMain};
  }
`;

export const GrandTotal = styled.div`
  font-size: 1.4rem;
  font-weight: 900;
  color: ${({ theme }) => theme.colors.primary["500"]};
`;

export const Subtitle = styled.div`
  font-size: 0.95rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary["500"]};
`;

export const List = styled.div`
  padding: ${({ theme }) => theme.spacing(2)};
`;

export const ListHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(1)};
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.ui.borderMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0 5px 3px 5px;
  margin-bottom: 2px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.ui.borderLight};

  span:nth-child(1) {
    width: 30px;
    text-align: center;
  }
  span:nth-child(2) {
    flex: 1;
    text-align: left;
  }
  span:nth-child(3) {
    text-align: right;
  }
`;

export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(1)};
  padding: 5px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.ui.borderLight};

  &:last-child {
    border: none;
  }
`;

export const Name = styled.span`
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 0.9rem;
  font-weight: 500;
  text-align: left;
  padding-left: 5px;
`;

export const Points = styled.div`
  text-align: right;

  small {
    display: block;
    font-size: 0.7rem;
    color: ${({ theme }) => theme.colors.ui.borderMuted};
    line-height: 1;
  }

  strong {
    font-size: 0.95rem;
    color: ${({ theme }) => theme.colors.ui.textMain};
  }
`;

export const Empty = styled.div`
  text-align: center;
  color: ${({ theme }) => theme.colors.ui.borderMuted};
  padding: ${({ theme }) => theme.spacing(2.5)};
  font-style: italic;
`;

export const MissingHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing(1)};
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.ui.borderMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0 5px 3px 10px;
  margin-bottom: 2px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.ui.borderLight};
`;
