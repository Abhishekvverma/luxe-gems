'use client';

import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { collection, query, onSnapshot, doc, updateDoc, orderBy } from 'firebase/firestore';
import { db } from '@/firebase/config';

interface Order {
  id: string;
  userId: string;
  shippingDetails: {
    name: string;
    address: string;
    city: string;
    zipCode?: string;
  };
  items?: any[];
  total: number;
  status: string;
  createdAt: any;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newOrderIds, setNewOrderIds] = useState<string[]>([]);
  const isInitialLoad = React.useRef(true);

  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      // First tone (D5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
      gain1.gain.setValueAtTime(0.15, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.15);

      // Second tone (A5)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
      gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(ctx.currentTime + 0.12);
      osc2.stop(ctx.currentTime + 0.32);
    } catch (err) {
      console.error('Failed to play notification sound:', err);
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: Order[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Order);
      });

      if (!isInitialLoad.current) {
        const addedChanges = snapshot.docChanges().filter(change => change.type === 'added');
        if (addedChanges.length > 0) {
          playNotificationSound();
          const newIds = addedChanges.map(change => change.doc.id);
          setNewOrderIds(prev => [...prev, ...newIds]);

          // Auto clear highlight after 10 seconds
          setTimeout(() => {
            setNewOrderIds(prev => prev.filter(id => !newIds.includes(id)));
          }, 10000);
        }
      } else {
        isInitialLoad.current = false;
      }

      setOrders(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', id), {
        status: newStatus
      });
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  return (
    <Container>
      <Header>
        <Title>Orders Management</Title>
        <Subtitle>Track and update customer orders.</Subtitle>
      </Header>

      <TableContainer>
        {loading ? (
          <LoadingText>Loading orders...</LoadingText>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>City</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <OrderRow key={o.id} $isNew={newOrderIds.includes(o.id)}>
                  <td>{o.id.slice(0, 8)}...</td>
                  <td><strong>{o.shippingDetails?.name || 'Unknown'}</strong></td>
                  <td>{o.shippingDetails?.city || '-'}</td>
                  <td>₹{o.total?.toLocaleString() || 0}</td>
                  <td>
                    <Select 
                      value={o.status || 'processing'} 
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    >
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </Select>
                  </td>
                  <td>
                    <ViewBtn onClick={() => { setSelectedOrder(o); setModalOpen(true); }}>View</ViewBtn>
                  </td>
                </OrderRow>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center' }}>No orders found.</td></tr>
              )}
            </tbody>
          </Table>
        )}
      </TableContainer>

      {modalOpen && selectedOrder && (
        <ModalOverlay onClick={() => setModalOpen(false)}>
          <ModalContent onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <h2>Order Details</h2>
              <CloseBtn onClick={() => setModalOpen(false)}>×</CloseBtn>
            </ModalHeader>
            <ModalBody>
              <Section>
                <h3>Order ID</h3>
                <p>{selectedOrder.id}</p>
                <p><strong>Status:</strong> {selectedOrder.status}</p>
              </Section>
              <Section>
                <h3>Customer Info</h3>
                <p><strong>Name:</strong> {selectedOrder.shippingDetails?.name || 'N/A'}</p>
                <p><strong>Address:</strong> {selectedOrder.shippingDetails?.address || 'N/A'}, {selectedOrder.shippingDetails?.city || ''} {selectedOrder.shippingDetails?.zipCode || ''}</p>
              </Section>
              <Section>
                <h3>Items</h3>
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  <ItemList>
                    {selectedOrder.items.map((item, idx) => (
                      <ItemRow key={idx}>
                        <ItemInfo>
                          {item.image && (
                            <ProductImage src={item.image} alt={item.name} />
                          )}
                          <ItemDetails>
                            <ItemName>{item.name}</ItemName>
                            <ItemMeta>
                              Qty: {item.quantity || 1} {item.size ? `| Size: ${item.size}` : ''}
                            </ItemMeta>
                          </ItemDetails>
                        </ItemInfo>
                        <ItemPrice>₹{item.price?.toLocaleString()}</ItemPrice>
                      </ItemRow>
                    ))}
                  </ItemList>
                ) : (
                  <p>No items found.</p>
                )}
              </Section>
              <Section>
                <h3>Order Total</h3>
                <p style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{selectedOrder.total?.toLocaleString() || 0}</p>
              </Section>
            </ModalBody>
          </ModalContent>
        </ModalOverlay>
      )}
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
`;

const Header = styled.div`
  margin-bottom: 30px;
`;

const Title = styled.h1`
  font-size: 24px;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 14px;
`;

const TableContainer = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  overflow: hidden;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;

  th, td {
    padding: 16px;
    text-align: left;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    font-size: 14px;
    color: ${({ theme }) => theme.colors.text};
  }

  th {
    background: ${({ theme }) => theme.colors.tableHeaderBg};
    color: ${({ theme }) => theme.colors.textMuted};
    font-weight: 500;
  }
`;

const Select = styled.select`
  padding: 6px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  font-size: 13px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  option {
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const LoadingText = styled.div`
  padding: 40px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ViewBtn = styled.button`
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.secondary};
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.2s;
  
  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  border-radius: 12px;
  overflow-y: auto;
  box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  h2 {
    margin: 0;
    font-size: 20px;
    color: ${({ theme }) => theme.colors.text};
  }
`;

const CloseBtn = styled.button`
  background: transparent;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ModalBody = styled.div`
  padding: 20px;
`;

const Section = styled.div`
  margin-bottom: 24px;
  
  h3 {
    margin: 0 0 8px 0;
    font-size: 14px;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.textMuted};
    letter-spacing: 0.5px;
  }
  
  p {
    margin: 0 0 4px 0;
    color: ${({ theme }) => theme.colors.text};
    font-size: 15px;
  }
`;

const ItemList = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  overflow: hidden;
`;

const ItemRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  
  &:last-child {
    border-bottom: none;
  }
`;

const ItemInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ProductImage = styled.img`
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.badgeBg};
`;

const ItemDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const ItemName = styled.span`
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const ItemMeta = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ItemPrice = styled.span`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const OrderRow = styled.tr<{ $isNew?: boolean }>`
  background: ${({ $isNew }) => $isNew ? 'rgba(212, 175, 55, 0.15) !important' : 'transparent'};
  animation: ${({ $isNew }) => $isNew ? 'pulseGold 2s infinite ease-in-out' : 'none'};
  transition: background-color 0.5s ease;

  @keyframes pulseGold {
    0% { background-color: rgba(212, 175, 55, 0.08); }
    50% { background-color: rgba(212, 175, 55, 0.22); }
    100% { background-color: rgba(212, 175, 55, 0.08); }
  }

  &:hover {
    background: ${({ theme }) => theme.colors.hoverBg} !important;
  }
`;
