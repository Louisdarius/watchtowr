import {
  Button,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
} from "@chakra-ui/react";
import { ReactNode, useRef } from "react";

interface AlertDialogTaskProps {
  children: ReactNode;
  header: string;
  isOpen: boolean;
  onClickMessage: string;
  onOpen?: () => void;
  onClose: () => void;
  onClick: () => void;
}

export function ChakraModal({
  children,
  header,
  isOpen,
  onClickMessage,
  onClose,
  onClick,
}: AlertDialogTaskProps) {
  const btnRef = useRef(null);
  return (
    <>
      <Modal
        onClose={onClose}
        finalFocusRef={btnRef}
        isOpen={isOpen}
        scrollBehavior="inside"
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{header}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>{children}</ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" onClick={onClick}>
              {onClickMessage}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
