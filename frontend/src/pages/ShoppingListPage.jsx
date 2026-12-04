import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { useShoppingList } from '../hooks/useShoppingList';
import { useProducts } from '../hooks/useProducts';
import { api } from '../api/api';
import { theme } from '../theme/theme';
import searchIcon from '../assets/icons/search.svg';
import { shortUnit } from '../utils/units';

const Container = styled.div`
  padding: ${theme.spacing.lg};
  max-width: 1200px;
  margin: 0 auto;
`;

const SearchBar = styled.div`
  display: flex;
  gap: ${theme.spacing.md};
  margin-bottom: ${theme.spacing.md};
`;

const SearchInputWrapper = styled.div`
  flex: 1;
  background-color: ${theme.colors.cardBackground};
  border-radius: ${theme.radius.pill};
  display: flex;
  align-items: center;
  padding: 0 ${theme.spacing.lg};
  box-shadow: ${theme.shadow.card};
  
  img {
    width: 40px;
    height: 40px;
    margin-right: ${theme.spacing.sm};
    opacity: 0.6;
  }
`;

const SearchInput = styled.input`
  flex: 1;
  padding: ${theme.spacing.md} 0;
  border: none;
  background: transparent;
  font-size: ${theme.fontSize.md};
  font-family: ${theme.fonts.body};
  color: ${theme.colors.textPrimary};
  
  &::placeholder {
    color: ${theme.colors.textSecondary};
  }
  
  &:focus {
    outline: none;
  }
`;

const TabsRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${theme.spacing.lg};
`;

const SortWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: ${theme.fontSize.sm};
  color: ${theme.colors.textPrimary};
`;

const SortLabel = styled.span`
  color: ${theme.colors.textSecondary};
`;

const SortSelect = styled.select`
  background: transparent;
  border: none;
  font-family: ${theme.fonts.body};
  font-size: ${theme.fontSize.sm};
  color: ${theme.colors.textPrimary};
  cursor: pointer;
  appearance: none;
  padding-right: 16px;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%231F2D24' stroke-width='2'%3e%3cpath d='M6 9l6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0 center;

  &:focus {
    outline: none;
  }
`;

const CategoryGroup = styled.div`
  margin-bottom: ${theme.spacing.lg};
`;

const CategoryTitle = styled.h2`
  font-family: ${theme.fonts.body};
  font-size: ${theme.fontSize.lg};
  font-weight: ${theme.fontWeight.regular};
  color: ${theme.colors.textPrimary};
  margin-bottom: ${theme.spacing.sm};
`;

const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm};
`;

const Item = styled.div`
  background-color: ${theme.colors.cardBackground};
  border-radius: ${theme.radius.pill};
  padding: ${theme.spacing.md} ${theme.spacing.lg};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md};
  box-shadow: ${theme.shadow.card};
`;

const ItemAmount = styled.span`
  color: ${theme.colors.primary};
  font-size: ${theme.fontSize.md};
  min-width: 70px;
`;

const ItemName = styled.span`
  color: ${theme.colors.primary};
  font-weight: ${theme.fontWeight.bold};
  font-size: ${theme.fontSize.md};
  flex: 1;
`;

const Ratio = styled.span`
  background-color: ${(props) => props.$bgColor};
  color: ${(props) => props.$color};
  padding: 4px 12px;
  border-radius: ${theme.radius.pill};
  font-size: ${theme.fontSize.sm};
`;

const Checkbox = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid ${theme.colors.primary};
  background-color: transparent;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${theme.spacing.xxl} ${theme.spacing.lg};
  color: ${theme.colors.textSecondary};
`;

/* ===== TOAST ===== */

const ToastContainer = styled.div`
  position: fixed;
  top: 24px;
  left: 16px;
  right: 16px;
  max-width: 600px;
  margin: 0 auto;
  z-index: 1000;
  animation: slideDown 0.3s ease-out;

  @keyframes slideDown {
    from { transform: translateY(-120%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
`;

const Toast = styled.div`
  background-color: ${theme.colors.primary};
  color: white;
  border-radius: ${theme.radius.lg};
  padding: ${theme.spacing.md} ${theme.spacing.lg};
  box-shadow: ${theme.shadow.elevated};
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm};
`;

const ToastTopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${theme.spacing.md};
  flex-wrap: wrap;
`;

const ToastTitle = styled.span`
  font-weight: ${theme.fontWeight.semibold};
  font-size: ${theme.fontSize.md};
`;

const QuantityPill = styled.div`
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: ${theme.radius.pill};
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px;
`;

const QuantityBtn = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: white;
  color: ${theme.colors.primary};
  border: none;
  font-size: 16px;
  cursor: pointer;
  font-weight: bold;
  
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const QuantityValue = styled.span`
  color: white;
  font-weight: ${theme.fontWeight.semibold};
  min-width: 60px;
  text-align: center;
  font-size: ${theme.fontSize.sm};
`;

const ToastActions = styled.div`
  display: flex;
  gap: ${theme.spacing.sm};
  justify-content: flex-end;
`;

const UndoBtn = styled.button`
  background: transparent;
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.4);
  padding: 8px 16px;
  border-radius: ${theme.radius.pill};
  font-size: ${theme.fontSize.sm};
  font-family: ${theme.fonts.body};
  cursor: pointer;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const ConfirmBtn = styled.button`
  background: white;
  color: ${theme.colors.primary};
  border: none;
  padding: 8px 16px;
  border-radius: ${theme.radius.pill};
  font-size: ${theme.fontSize.sm};
  font-weight: ${theme.fontWeight.semibold};
  font-family: ${theme.fonts.body};
  cursor: pointer;
  
  &:hover {
    opacity: 0.9;
  }
`;

function ShoppingListPage() {
  const { items, reload, loading } = useShoppingList();
  const { reload: reloadProducts } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('category');
  
  // TOAST STATE
  const [pendingToast, setPendingToast] = useState(null);  // { item, quantity }
  const [hiddenIds, setHiddenIds] = useState(new Set());
  const timerRef = useRef(null);

  // Cleanup Timer bei Seitenwechsel
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Items filtern - abgehakte UND temporär versteckte raus
  const filteredItems = items.filter((item) => {
    if (item.isBought) return false;  // abgehakte raus
    if (hiddenIds.has(item._id)) return false;  // temporär versteckt

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const productName = item.product?.name || item.name || '';
      const categoryName = item.category?.name || '';
      return productName.toLowerCase().includes(query) ||
             categoryName.toLowerCase().includes(query);
    }

    return true;
  });

  const getItemName = (item) => (item.product?.name || item.name || '').toLowerCase();

  const sortedItems = [...filteredItems].sort((a, b) =>
    getItemName(a).localeCompare(getItemName(b), 'de')
  );

  const groupedByCategory = sortBy === 'category'
    ? sortedItems.reduce((groups, item) => {
        const name = item.category?.name || 'Ohne Kategorie';
        if (!groups[name]) groups[name] = [];
        groups[name].push(item);
        return groups;
      }, {})
    : null;

  const getRatioColors = (item) => {
    if (!item.product) return { bg: theme.colors.primaryLight, color: theme.colors.primary };
    if (item.product.currentAmount === 0) return { bg: theme.colors.signalLight, color: theme.colors.signal };
    return { bg: theme.colors.secondaryLight, color: theme.colors.secondary };
  };

  /* ========== TOAST-LOGIK ========== */

  // 1. User klickt Checkbox
  const handleCheck = (item) => {
    // Falls schon ein anderer Toast offen: alten erst bestätigen
    if (pendingToast) {
      confirmPurchase(pendingToast.item, pendingToast.quantity);
    }

    // Item verstecken (visuell)
    setHiddenIds((prev) => new Set(prev).add(item._id));

    // Toast zeigen mit vorgeschlagener Menge
    setPendingToast({ item, quantity: item.quantity });

    // Timer: Auto-Übernehmen nach 5 Sek
    timerRef.current = setTimeout(() => {
      confirmPurchase(item, item.quantity);
    }, 5000);
  };

  // 2a. "Rückgängig" klick
  const handleUndo = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (pendingToast) {
      setHiddenIds((prev) => {
        const next = new Set(prev);
        next.delete(pendingToast.item._id);
        return next;
      });
    }
    setPendingToast(null);
  };

  // 2b. "Übernehmen" (manuell oder per Timer)
  const confirmPurchase = async (item, quantity) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPendingToast(null);
    // hidden-Status bleibt bis reload

    try {
      // Produkt aufstocken (nur wenn verlinkt)
      if (item.product?._id) {
        const newAmount = (item.product.currentAmount || 0) + quantity;
        await api.updateProduct(item.product._id, { currentAmount: newAmount });
      }
      // Shopping-Item löschen
      await api.deleteShoppingItem(item._id);
    } catch (err) {
      console.error('Fehler beim Bestätigen:', err);
      // Bei Fehler: Item wieder zeigen
      setHiddenIds((prev) => {
        const next = new Set(prev);
        next.delete(item._id);
        return next;
      });
    } finally {
      reload();
      reloadProducts();
    }
  };

  // 3. Menge anpassen im Toast
  const changeQuantity = (delta) => {
    setPendingToast((prev) => prev ? {
      ...prev,
      quantity: Math.max(1, prev.quantity + delta),
    } : null);
  };

  /* ========== RENDER ========== */

  const renderItem = (item) => {
    const ratioColors = getRatioColors(item);
    const productName = item.product?.name || item.name;
    return (
      <Item key={item._id}>
        <ItemAmount>
          {item.quantity} {shortUnit(item.unit) || 'Stk.'}
        </ItemAmount>
        <ItemName>{productName}</ItemName>
        {item.product && item.product.minAmount != null && (
          <Ratio $bgColor={ratioColors.bg} $color={ratioColors.color}>
            {item.product.currentAmount}/{item.product.minAmount} {shortUnit(item.product.unit)}
          </Ratio>
        )}
        <Checkbox
          onClick={() => handleCheck(item)}
          aria-label="Abhaken"
        />
      </Item>
    );
  };

  return (
    <>
      {/* ===== TOAST ===== */}
      {pendingToast && (
        <ToastContainer>
          <Toast>
            <ToastTopRow>
              <ToastTitle>
                ✓ {pendingToast.item.product?.name || pendingToast.item.name} eingekauft
              </ToastTitle>
              <QuantityPill>
                <QuantityBtn
                  onClick={() => changeQuantity(-1)}
                  disabled={pendingToast.quantity <= 1}
                >
                  −
                </QuantityBtn>
                <QuantityValue>
                  {pendingToast.quantity} {shortUnit(pendingToast.item.unit) || 'Stk.'}
                </QuantityValue>
                <QuantityBtn onClick={() => changeQuantity(1)}>+</QuantityBtn>
              </QuantityPill>
            </ToastTopRow>
            <ToastActions>
              <UndoBtn onClick={handleUndo}>Rückgängig</UndoBtn>
              <ConfirmBtn
                onClick={() => confirmPurchase(pendingToast.item, pendingToast.quantity)}
              >
                Übernehmen
              </ConfirmBtn>
            </ToastActions>
          </Toast>
        </ToastContainer>
      )}

      <Container>
        <SearchBar>
          <SearchInputWrapper>
            <img src={searchIcon} alt="" />
            <SearchInput
              placeholder="Produkt suchen"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </SearchInputWrapper>
        </SearchBar>

        <TabsRow>
          <div />
          <SortWrapper>
            <SortLabel>Sortierung:</SortLabel>
            <SortSelect
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="category">Kategorie</option>
              <option value="name-asc">Name A–Z</option>
            </SortSelect>
          </SortWrapper>
        </TabsRow>

        {loading ? (
          <EmptyState>Lade Einkaufsliste...</EmptyState>
        ) : sortedItems.length === 0 ? (
          <EmptyState>Deine Einkaufsliste ist leer</EmptyState>
        ) : groupedByCategory ? (
          Object.entries(groupedByCategory).map(([categoryName, categoryItems]) => (
            <CategoryGroup key={categoryName}>
              <CategoryTitle>{categoryName}</CategoryTitle>
              <ItemList>
                {categoryItems.map((item) => renderItem(item))}
              </ItemList>
            </CategoryGroup>
          ))
        ) : (
          <ItemList>
            {sortedItems.map((item) => renderItem(item))}
          </ItemList>
        )}
      </Container>
    </>
  );
}

export default ShoppingListPage;